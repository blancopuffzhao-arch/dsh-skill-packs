/**
 * List path unit tests: sha256 verification, modified/missing detection, and
 * untracked skill reporting.
 * @module test/list.test
 */

import assert from 'node:assert/strict'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createInstaller } from '../tools/installer.js'
import { FakeGitHub, SHA1, cleanTempDir, makeTarGz, makeTempDir, skillMd } from './helpers.js'

export async function runListTests() {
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
      { path: `demo-${SHA1}/docs/guide.md`, data: '# guide' },
    ]))
    await installer.install({ repo: 'acme/demo' })

    // Fresh install verifies ok.
    let listed = await installer.list({})
    assert.equal(listed.skills.find((skill) => skill.name === 'demo-skill').status, 'ok')

    // Tampering with a tracked file is detected.
    await writeFile(join(root, 'demo-skill', 'docs', 'guide.md'), '# tampered')
    listed = await installer.list({})
    assert.equal(listed.skills.find((skill) => skill.name === 'demo-skill').status, 'modified')

    // Deleting a tracked file is detected too.
    await writeFile(join(root, 'demo-skill', 'docs', 'guide.md'), '# guide')
    await rm(join(root, 'demo-skill', 'docs', 'guide.md'))
    listed = await installer.list({})
    assert.equal(listed.skills.find((skill) => skill.name === 'demo-skill').status, 'modified')

    // An untracked skill directory shows up with a warning.
    await mkdir(join(root, 'stray-skill'), { recursive: true })
    await writeFile(join(root, 'stray-skill', 'SKILL.md'), skillMd({ name: 'stray-skill' }))
    listed = await installer.list({})
    const stray = listed.skills.find((skill) => skill.name === 'stray-skill')
    assert.equal(stray.status, 'untracked')
    assert.ok(listed.warnings.some((warning) => /not tracked/u.test(warning)))

    // An empty scope list is a clean result, not an error.
    const empty = await installer.list({ scope: 'project' })
    assert.equal(empty.ok, true)
    assert.equal(empty.skills.length, 0)

    // A corrupted lock file fails loud with LOCK_ERROR.
    await writeFile(join(root, 'skills-lock.json'), '{ not json')
    await assert.rejects(
      () => installer.list({}),
      (error) => error.code === 'LOCK_ERROR' && /not valid JSON/u.test(error.message),
    )
  } finally {
    await cleanTempDir(home)
    await cleanTempDir(cwd)
  }
}
