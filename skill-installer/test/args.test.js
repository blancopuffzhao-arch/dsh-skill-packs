/**
 * Argument validation and repository spec parsing tests.
 * @module test/args.test
 */

import assert from 'node:assert/strict'
import { checkInstallArgs, checkRemoveArgs, checkSharedArgs, checkUpdateArgs, parseRepoSpec } from '../tools/args.js'
import { InstallerError, CODES } from '../tools/errors.js'

export async function runArgsTests() {
  // Repo spec parsing.
  assert.deepEqual(parseRepoSpec('acme/demo'), {
    owner: 'acme', repo: 'demo', ref: undefined, url: 'https://github.com/acme/demo',
  })
  assert.deepEqual(parseRepoSpec('acme/demo@v1.2.3'), {
    owner: 'acme', repo: 'demo', ref: 'v1.2.3', url: 'https://github.com/acme/demo',
  })
  assert.deepEqual(parseRepoSpec('https://github.com/Acme/Demo'), {
    owner: 'acme', repo: 'demo', ref: undefined, url: 'https://github.com/Acme/Demo',
  })
  assert.deepEqual(parseRepoSpec('https://github.com/acme/demo.git'), {
    owner: 'acme', repo: 'demo', ref: undefined, url: 'https://github.com/acme/demo',
  })
  assert.deepEqual(parseRepoSpec('https://github.com/acme/demo/tree/v2.0.0'), {
    owner: 'acme', repo: 'demo', ref: 'v2.0.0', url: 'https://github.com/acme/demo',
  })
  assert.throws(() => parseRepoSpec('not-a-repo'), (error) => error instanceof InstallerError && error.code === CODES.REPO_SPEC_INVALID)
  assert.throws(() => parseRepoSpec(''), (error) => error instanceof InstallerError && error.code === CODES.REPO_SPEC_INVALID)

  // Shared argument checks.
  assert.deepEqual(checkSharedArgs({}), { scope: 'user', dryRun: false })
  assert.deepEqual(checkSharedArgs({ scope: 'project', dry_run: true }), { scope: 'project', dryRun: true })
  assert.throws(() => checkSharedArgs({ scope: 'team' }), (error) => error.code === CODES.INVALID_ARGS)
  assert.throws(() => checkSharedArgs(null), (error) => error.code === CODES.INVALID_ARGS)

  // Per-tool checks.
  assert.deepEqual(checkInstallArgs({ repo: 'acme/demo' }), { repo: 'acme/demo', scope: 'user', dryRun: false })
  assert.throws(() => checkInstallArgs({}), (error) => error.code === CODES.INVALID_ARGS)
  assert.throws(() => checkInstallArgs({ repo: '  ' }), (error) => error.code === CODES.INVALID_ARGS)
  assert.throws(() => checkUpdateArgs({ skill: '' }), (error) => error.code === CODES.INVALID_ARGS)
  assert.throws(() => checkUpdateArgs({}), (error) => error.code === CODES.INVALID_ARGS)
  assert.deepEqual(checkUpdateArgs({ skill: 'all' }), { skill: 'all', scope: 'user', dryRun: false })
  assert.deepEqual(checkRemoveArgs({ skill: 'demo-skill', scope: 'project' }), { skill: 'demo-skill', scope: 'project', dryRun: false })
  assert.throws(() => checkRemoveArgs({ skill: ' x ' }), (error) => error.code === CODES.INVALID_ARGS)
}
