/**
 * Remove path unit tests: deleting only lock-listed files, keeping untracked
 * files, refusing unknown skills, and surviving tampered lock entries.
 * @module test/remove.test
 */

import assert from 'node:assert/strict'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createInstaller } from '../tools/installer.js'
import { lockedFilePath } from '../tools/lockfile.js'
import { InstallerError, CODES } from '../tools/errors.js'
import { FakeGitHub, SHA1, cleanTempDir, makeTarGz, makeTempDir, skillMd } from './helpers.js'

export async function runRemoveTests() {
  // Remove deletes exactly the lock-listed files and keeps user files.
  {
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
    const root = installer.skillsRoot('user')
    try {
      github.setRepo('acme', 'demo', { defaultBranch: 'main', license: 'MIT' })
      github.setCommit('acme', 'demo', 'main', SHA1)
      github.setTarball('acme', 'demo', SHA1, makeTarGz([
        { path: `demo-${SHA1}/SKILL.md`, data: skillMd() },
        { path: `demo-${SHA1}/scripts`, type: '5' },
        { path: `demo-${SHA1}/scripts/tool.sh`, data: 'echo tool' },
      ]))
      await installer.install({ repo: 'acme/demo' })
      // A user file appears after install (not in the lock).
      await writeFile(join(root, 'demo-skill', 'user-notes.md'), 'user data')

      const result = await installer.remove({ skill: 'demo-skill' })
      assert.equal(result.ok, true)
      assert.equal(result.skills[0].status, 'removed')
      await assert.rejects(() => stat(join(root, 'demo-skill', 'SKILL.md')))
      await assert.rejects(() => stat(join(root, 'demo-skill', 'scripts', 'tool.sh')))
      // Untracked file survives and the directory remains.
      assert.equal(await readFile(join(root, 'demo-skill', 'user-notes.md'), 'utf8'), 'user data')
      assert.ok(result.warnings.some((warning) => /untracked files/u.test(warning)))
      const lock = JSON.parse(await readFile(join(root, 'skills-lock.json'), 'utf8'))
      assert.equal(Object.hasOwn(lock.skills, 'demo-skill'), false)

      // Removing again fails cleanly.
      await assert.rejects(
        () => installer.remove({ skill: 'demo-skill' }),
        (error) => error instanceof InstallerError && error.code === CODES.NOT_INSTALLED,
      )
    } finally {
      await cleanTempDir(home)
      await cleanTempDir(cwd)
    }
  }

  // A clean remove prunes the skill directory entirely.
  {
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
    const root = installer.skillsRoot('user')
    try {
      github.setRepo('acme', 'demo', { defaultBranch: 'main', license: null })
      github.setCommit('acme', 'demo', 'main', SHA1)
      github.setTarball('acme', 'demo', SHA1, makeTarGz([{ path: `demo-${SHA1}/SKILL.md`, data: skillMd() }]))
      await installer.install({ repo: 'acme/demo' })
      await installer.remove({ skill: 'demo-skill' })
      await assert.rejects(() => stat(join(root, 'demo-skill')))
    } finally {
      await cleanTempDir(home)
      await cleanTempDir(cwd)
    }
  }

  // Lock path validation rejects traversal even when the lock is tampered.
  {
    const root = '/tmp/skills-root'
    assert.equal(lockedFilePath(root, 'good-skill', 'SKILL.md'), '/tmp/skills-root/good-skill/SKILL.md')
    assert.equal(lockedFilePath(root, 'good-skill', '../other/SKILL.md'), null)
    assert.equal(lockedFilePath(root, 'good-skill', '/etc/passwd'), null)
    assert.equal(lockedFilePath(root, 'good-skill', 'a/../../b'), null)
    assert.equal(lockedFilePath(root, 'good-skill', ''), null)
    assert.equal(lockedFilePath(root, 'good-skill', 42), null)
  }

  // A tampered lock entry with a hostile file list never deletes outside.
  {
    const home = await makeTempDir()
    const cwd = await makeTempDir()
    const github = new FakeGitHub()
    const installer = createInstaller({
      homeDir: join(home, '.dsh'),
      cwd,
      fetchImpl: github.fetch,
      apiBase: github.apiBase,
      tarballBase: github.tarballBase,
    })
    try {
      github.setRepo('acme', 'demo', { defaultBranch: 'main' })
      github.setCommit('acme', 'demo', 'main', SHA1)
      github.setTarball('acme', 'demo', SHA1, makeTarGz([{ path: `demo-${SHA1}/SKILL.md`, data: skillMd() }]))
      await installer.install({ repo: 'acme/demo' })
      const root = installer.skillsRoot('user')
      // Keep the deleted target alive elsewhere: a file outside the skill dir.
      await writeFile(join(root, 'precious.md'), 'do not delete')
      const lockPath = join(root, 'skills-lock.json')
      const lock = JSON.parse(await readFile(lockPath, 'utf8'))
      lock.skills['demo-skill'].files.push({ path: '../precious.md', sha256: '0'.repeat(64), size: 1 })
      await writeFile(lockPath, JSON.stringify(lock))

      const result = await installer.remove({ skill: 'demo-skill' })
      assert.equal(result.ok, true)
      assert.ok(result.warnings.some((warning) => /not deleted/u.test(warning)))
      assert.equal(await readFile(join(root, 'precious.md'), 'utf8'), 'do not delete')
    } finally {
      await cleanTempDir(home)
      await cleanTempDir(cwd)
    }
  }
}
