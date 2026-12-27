/**
 * Tar extractor unit tests: normal extraction, common-root stripping,
 * traversal and link rejection, size caps.
 * @module test/tar.test
 */

import assert from 'node:assert/strict'
import { makeTarGz } from './helpers.js'
import { extractTarGz, stripCommonRoot } from '../tools/tar.js'
import { InstallerError, CODES } from '../tools/errors.js'

export async function runTarTests() {
  // Normal extraction with a shared top-level directory.
  const archive = makeTarGz([
    { path: 'repo-deadbeef/SKILL.md', data: '# hi' },
    { path: 'repo-deadbeef/scripts', type: '5' },
    { path: 'repo-deadbeef/scripts/helper.sh', data: 'echo ok' },
  ])
  const { files } = extractTarGz(archive)
  assert.equal(files.length, 2)
  const stripped = stripCommonRoot(files)
  assert.deepEqual(stripped.map((file) => file.path).sort(), ['SKILL.md', 'scripts/helper.sh'])
  assert.equal(stripped.find((file) => file.path === 'scripts/helper.sh').data.toString(), 'echo ok')

  // Traversal entries are rejected.
  assert.throws(
    () => extractTarGz(makeTarGz([{ path: '../evil.sh', data: 'x' }])),
    (error) => error instanceof InstallerError && error.code === CODES.EXTRACT_FAILED && /escapes/u.test(error.message),
  )
  assert.throws(
    () => extractTarGz(makeTarGz([{ path: '/absolute.sh', data: 'x' }])),
    (error) => error instanceof InstallerError && error.code === CODES.EXTRACT_FAILED,
  )

  // Symlinks are rejected outright.
  assert.throws(
    () => extractTarGz(makeTarGz([{ path: 'repo-a/link', type: '2', data: '/etc/passwd' }])),
    (error) => error instanceof InstallerError && error.code === CODES.EXTRACT_FAILED && /link/u.test(error.message),
  )

  // PAX extended headers are skipped, and their path override applies.
  const paxValue = 'repo-b/long-name-dir/file.txt'
  const paxRecord = `path=${paxValue}\n`
  const paxTotal = paxRecord.length + String(paxRecord.length + 1).length + 1
  const paxPayload = Buffer.from(`${paxTotal} ${paxRecord}`)
  const pax = makeTarGz([
    { path: 'pax-header', type: 'x', data: paxPayload },
    { path: 'short', data: 'content' },
  ])
  const withPax = extractTarGz(pax)
  assert.deepEqual(withPax.files.map((file) => file.path), ['repo-b/long-name-dir/file.txt'])

  // Backslash separators are normalized into separators (no escape), but a
  // backslash traversal attempt is still caught because ".." is a segment.
  assert.throws(
    () => extractTarGz(makeTarGz([{ path: '..\\evil.sh', data: 'x' }])),
    (error) => error instanceof InstallerError && error.code === CODES.EXTRACT_FAILED,
  )
}
