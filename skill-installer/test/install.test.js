/**
 * Install path unit tests: successful installs (both layouts), frontmatter
 * validation failures, no-license warnings, dry runs, duplicate installs,
 * and tag/URL resolution.
 * @module test/install.test
 */

import assert from 'node:assert/strict'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createInstaller } from '../tools/installer.js'
import { InstallerError, CODES } from '../tools/errors.js'
import { FakeGitHub, SHA1, cleanTempDir, makeTarGz, makeTempDir, skillMd } from './helpers.js'

async function makeInstaller() {
  const home = await makeTempDir()
  const cwd = await makeTempDir()
  const github = new FakeGitHub()
  const installer = createInstaller({
    homeDir: join(home, '.dsh'),
    cwd,
    fetchImpl: github.fetch,
    apiBase: github.apiBase,
    tarballBase: github.tarballBase,
    now: () => '2026-01-01T00:00:00.000Z',
  })
  return {
    home,
    cwd,
    github,
    installer,
    root: installer.skillsRoot('user'),
    cleanup: async () => {
      await cleanTempDir(home)
      await cleanTempDir(cwd)
    },
  }
}

function serveRootRepo(github, { files, owner = 'acme', repo = 'demo', commit = SHA1, ref = 'main', license = 'MIT' }) {
  github.setRepo(owner, repo, { defaultBranch: 'main', license })
  github.setCommit(owner, repo, ref, commit)
  github.setTarball(owner, repo, commit, makeTarGz(files.map((file) => ({ ...file, path: `${repo}-${commit}/${file.path}` }))))
}

export async function runInstallTests() {
  // 1. Normal install, root layout, user scope.
  {
    const env = await makeInstaller()
    try {
      const files = [
        { path: 'SKILL.md', data: skillMd({ name: 'demo-skill', description: 'A demo skill.' }) },
        { path: 'LICENSE', data: 'MIT license text' },
        { path: 'scripts', type: '5' },
        { path: 'scripts/helper.sh', data: 'echo hi' },
      ]
      serveRootRepo(env.github, { files })
      const result = await env.installer.install({ repo: 'acme/demo' })
      assert.equal(result.ok, true)
      assert.equal(result.action, 'install')
      assert.equal(result.skills.length, 1)
      assert.equal(result.skills[0].status, 'installed')
      assert.equal(result.skills[0].version, SHA1)
      assert.equal(result.security.reviewedFiles, 3)
      assert.equal(result.security.blocked, false)

      const skillFile = await readFile(join(env.root, 'demo-skill', 'SKILL.md'), 'utf8')
      assert.match(skillFile, /^---/u)
      assert.match(await readFile(join(env.root, 'demo-skill', 'scripts/helper.sh'), 'utf8'), /echo hi/u)

      const lock = JSON.parse(await readFile(join(env.root, 'skills-lock.json'), 'utf8'))
      assert.equal(lock.version, 1)
      const record = lock.skills['demo-skill']
      assert.equal(record.source.owner, 'acme')
      assert.equal(record.source.resolvedCommit, SHA1)
      assert.equal(record.verification.licenseFilePresent, true)
      assert.equal(record.verification.licenseSpdx, 'MIT')
      assert.deepEqual(record.files.map((file) => file.path).sort(), ['LICENSE', 'SKILL.md', 'scripts/helper.sh'])
      for (const file of record.files) {
        assert.match(file.sha256, /^[0-9a-f]{64}$/u)
        assert.equal(typeof file.size, 'number')
      }

      const listed = await env.installer.list({})
      assert.equal(listed.skills.find((skill) => skill.name === 'demo-skill').status, 'ok')

      // 2. Installing the same repo again is refused.
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && error.code === CODES.ALREADY_INSTALLED,
      )
    } finally {
      await env.cleanup()
    }
  }

  // 3. Multi-skill repository (skills/<name>/SKILL.md layout).
  {
    const env = await makeInstaller()
    try {
      const files = [
        { path: 'README.md', data: '# pack' },
        { path: 'skills/alpha/SKILL.md', data: skillMd({ name: 'alpha', description: 'Alpha skill.' }) },
        { path: 'skills/alpha/notes.md', data: 'notes for alpha' },
        { path: 'skills/beta/SKILL.md', data: skillMd({ name: 'beta', description: 'Beta skill.' }) },
      ]
      serveRootRepo(env.github, { files, repo: 'pack' })
      const result = await env.installer.install({ repo: 'acme/pack' })
      assert.equal(result.ok, true)
      assert.deepEqual(result.skills.map((skill) => skill.name).sort(), ['alpha', 'beta'])
      assert.match(await readFile(join(env.root, 'alpha', 'notes.md'), 'utf8'), /notes for alpha/u)
      // Repo-root files outside the skill dirs are not installed.
      await assert.rejects(() => stat(join(env.root, 'README.md')))
      const lock = JSON.parse(await readFile(join(env.root, 'skills-lock.json'), 'utf8'))
      assert.deepEqual(Object.keys(lock.skills).sort(), ['alpha', 'beta'])
    } finally {
      await env.cleanup()
    }
  }

  // 4. Frontmatter validation failure: invalid kebab-case name.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd({ name: 'Bad_Name', description: 'x' }) }] })
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && error.code === CODES.FRONTMATTER_INVALID && /kebab-case/u.test(error.message),
      )
      await assert.rejects(() => stat(join(env.root, 'skills-lock.json')))
    } finally {
      await env.cleanup()
    }
  }

  // 5. Frontmatter validation failure: unknown key outside the whitelist.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, {
        files: [{ path: 'SKILL.md', data: skillMd({ name: 'demo-skill', extra: 'license: proprietary' }) }],
      })
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && error.code === CODES.FRONTMATTER_INVALID && /not in the allowed set/u.test(error.message),
      )
    } finally {
      await env.cleanup()
    }
  }

  // 6. Description over 500 characters is rejected.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd({ description: 'x'.repeat(501) }) }] })
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && error.code === CODES.FRONTMATTER_INVALID,
      )
    } finally {
      await env.cleanup()
    }
  }

  // 7. Missing LICENSE warns but installs and records the warning.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd() }], license: null })
      const result = await env.installer.install({ repo: 'acme/demo' })
      assert.equal(result.ok, true)
      assert.ok(result.warnings.some((warning) => /no LICENSE/u.test(warning)))
      const lock = JSON.parse(await readFile(join(env.root, 'skills-lock.json'), 'utf8'))
      assert.equal(lock.skills['demo-skill'].verification.licenseFilePresent, false)
      assert.equal(lock.skills['demo-skill'].verification.licenseSpdx, null)
    } finally {
      await env.cleanup()
    }
  }

  // 8. Dry run performs no writes.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd() }] })
      const result = await env.installer.install({ repo: 'acme/demo', dry_run: true })
      assert.equal(result.ok, true)
      assert.equal(result.action, 'install-dry-run')
      assert.equal(result.dryRun, true)
      assert.equal(result.skills[0].status, 'would-install')
      await assert.rejects(() => stat(join(env.root, 'demo-skill')))
      await assert.rejects(() => stat(join(env.root, 'skills-lock.json')))
    } finally {
      await env.cleanup()
    }
  }

  // 9. Project scope installs into <cwd>/.dsh/skills.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd() }] })
      const result = await env.installer.install({ repo: 'acme/demo', scope: 'project' })
      assert.equal(result.ok, true)
      const projectRoot = join(env.cwd, '.dsh', 'skills')
      await readFile(join(projectRoot, 'demo-skill', 'SKILL.md'), 'utf8')
      await readFile(join(projectRoot, 'skills-lock.json'), 'utf8')
    } finally {
      await env.cleanup()
    }
  }

  // 10. Tag refs and full URLs resolve through the API (case is normalized).
  {
    const env = await makeInstaller()
    try {
      const files = [{ path: 'SKILL.md', data: skillMd() }]
      serveRootRepo(env.github, { files, commit: SHA1, ref: 'v1.0.0' })
      const result = await env.installer.install({ repo: 'https://github.com/Acme/Demo/tree/v1.0.0' })
      assert.equal(result.ok, true)
      const lock = JSON.parse(await readFile(join(env.root, 'skills-lock.json'), 'utf8'))
      assert.equal(lock.skills['demo-skill'].source.ref, 'v1.0.0')
      assert.equal(lock.skills['demo-skill'].source.owner, 'acme')
    } finally {
      await env.cleanup()
    }
  }

  // 11. A repository without SKILL.md is refused.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'README.md', data: '# nothing here' }] })
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && error.code === CODES.NO_SKILL_FOUND,
      )
    } finally {
      await env.cleanup()
    }
  }

  // 12. An untracked existing directory is never overwritten.
  {
    const env = await makeInstaller()
    try {
      serveRootRepo(env.github, { files: [{ path: 'SKILL.md', data: skillMd() }] })
      await mkdir(join(env.root, 'demo-skill'), { recursive: true })
      await writeFile(join(env.root, 'demo-skill', 'user-note.txt'), 'keep me')
      await assert.rejects(
        () => env.installer.install({ repo: 'acme/demo' }),
        (error) => error instanceof InstallerError && /refusing to overwrite/u.test(error.message),
      )
      assert.equal(await readFile(join(env.root, 'demo-skill', 'user-note.txt'), 'utf8'), 'keep me')
    } finally {
      await env.cleanup()
    }
  }

  // 13. Directory name mismatch in skills/<dir>/SKILL.md warns and uses the frontmatter name.
  {
    const env = await makeInstaller()
    try {
      const files = [{ path: 'skills/renamed/SKILL.md', data: skillMd({ name: 'actual-name', description: 'x' }) }]
      serveRootRepo(env.github, { files })
      const result = await env.installer.install({ repo: 'acme/demo' })
      assert.equal(result.ok, true)
      assert.ok(result.warnings.some((warning) => /differs from its directory/u.test(warning)))
      await readFile(join(env.root, 'actual-name', 'SKILL.md'), 'utf8')
    } finally {
      await env.cleanup()
    }
  }

  // 14. Monorepo bundle layout (<bundle>/skills/<name>/SKILL.md), as dsh-skill-packs publishes.
  {
    const env = await makeInstaller()
    try {
      const files = [
        { path: 'hallmark/README.md', data: '# hallmark bundle' },
        { path: 'hallmark/skills/hallmark/SKILL.md', data: skillMd({ name: 'hallmark', description: 'Design skill.' }) },
        { path: 'hallmark/skills/hallmark/references/a.md', data: 'ref a' },
        { path: 'planning-with-files/skills/planning-with-files/SKILL.md', data: skillMd({ name: 'planning-with-files', description: 'Planning skill.' }) },
      ]
      serveRootRepo(env.github, { files, repo: 'packs' })
      const result = await env.installer.install({ repo: 'acme/packs' })
      assert.equal(result.ok, true)
      assert.deepEqual(result.skills.map((skill) => skill.name).sort(), ['hallmark', 'planning-with-files'])
      assert.match(await readFile(join(env.root, 'hallmark', 'references', 'a.md'), 'utf8'), /ref a/u)
      await assert.rejects(() => stat(join(env.root, 'hallmark', 'README.md')))
      const lock = JSON.parse(await readFile(join(env.root, 'skills-lock.json'), 'utf8'))
      assert.equal(lock.skills.hallmark.layout, 'bundle-dir')
    } finally {
      await env.cleanup()
    }
  }
}
