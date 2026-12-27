/**
 * Version-locking lock file (skills-lock.json) stored at the root of each
 * skills directory. The lock file is user-editable and therefore untrusted:
 * every path it records is re-validated before any delete.
 * @module tools/lockfile
 */

import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { LOCK_FILE_NAME, LOCK_VERSION } from './constants.js'
import { CODES, InstallerError } from './errors.js'

/**
 * @param {string} skillsRoot absolute skills directory
 * @param {object} [options]
 * @param {(path: string) => Promise<string>} [options.readFileImpl]
 * @returns {Promise<{ path: string, data: { version: number, skills: Record<string, object> } }>}
 */
export async function readLock(skillsRoot, options = {}) {
  const readFileImpl = options.readFileImpl ?? ((path) => readFile(path, { encoding: 'utf8' }))
  const path = join(skillsRoot, LOCK_FILE_NAME)
  let raw
  try {
    raw = await readFileImpl(path)
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return { path, data: { version: LOCK_VERSION, skills: {} } }
    }
    throw new InstallerError(CODES.LOCK_ERROR, `cannot read lock file ${path}: ${error.message}`, { cause: error })
  }
  let data
  try {
    data = JSON.parse(raw)
  } catch (error) {
    throw new InstallerError(CODES.LOCK_ERROR, `lock file ${path} is not valid JSON: ${error.message}`, { cause: error })
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new InstallerError(CODES.LOCK_ERROR, `lock file ${path} has an invalid top-level value`)
  }
  if (data.version !== LOCK_VERSION) {
    throw new InstallerError(CODES.LOCK_ERROR, `lock file ${path} has unsupported version ${JSON.stringify(data.version)} (expected ${LOCK_VERSION})`)
  }
  if (typeof data.skills !== 'object' || data.skills === null || Array.isArray(data.skills)) {
    throw new InstallerError(CODES.LOCK_ERROR, `lock file ${path} is missing the "skills" object`)
  }
  return { path, data }
}

/**
 * Atomically write the lock file (temp file + rename).
 * @param {string} skillsRoot
 * @param {object} data
 * @param {object} [options]
 * @param {(path: string, content: string) => Promise<void>} [options.writeFileImpl]
 * @param {(from: string, to: string) => Promise<void>} [options.renameImpl]
 * @param {(path: string) => Promise<void>} [options.mkdirImpl]
 */
export async function writeLock(skillsRoot, data, options = {}) {
  const writeFileImpl = options.writeFileImpl ?? ((path, content) => writeFile(path, content, { encoding: 'utf8' }))
  const renameImpl = options.renameImpl ?? rename
  const mkdirImpl = options.mkdirImpl ?? ((path) => mkdir(path, { recursive: true }))
  const path = join(skillsRoot, LOCK_FILE_NAME)
  const temp = `${path}.${process.pid}.${Date.now()}.tmp`
  const content = `${JSON.stringify(data, null, 2)}\n`
  try {
    await mkdirImpl(skillsRoot)
    await writeFileImpl(temp, content)
    await renameImpl(temp, path)
  } catch (error) {
    throw new InstallerError(CODES.LOCK_ERROR, `cannot write lock file ${path}: ${error.message}`, { cause: error })
  }
  return path
}

/**
 * Validate one locked file path against its skill directory. Returns the
 * absolute path only when it resolves inside the skill directory.
 * @param {string} skillsRoot absolute skills directory
 * @param {string} skillName skill directory name
 * @param {string} relativePath locked relative path
 * @returns {string | null} absolute path, or null when the entry is hostile
 */
export function lockedFilePath(skillsRoot, skillName, relativePath) {
  if (typeof relativePath !== 'string' || relativePath === '') return null
  const normalized = relativePath.replaceAll('\\', '/')
  if (normalized.startsWith('/') || normalized.split('/').includes('..')) return null
  const skillDir = resolve(skillsRoot, skillName)
  const candidate = resolve(skillDir, ...normalized.split('/'))
  const inside = candidate === skillDir || candidate.startsWith(skillDir + sep)
  if (!inside) return null
  return candidate
}

/**
 * Verify a lock record's shape so corrupt locks fail loud instead of
 * silently deleting unrelated files.
 * @param {unknown} record
 * @param {string} name expected skill name
 * @returns {{ ok: boolean, reason?: string }}
 */
export function checkRecordShape(record, name) {
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    return { ok: false, reason: 'record is not an object' }
  }
  if (record.name !== name) {
    return { ok: false, reason: `record.name is ${JSON.stringify(record.name)} but the key is ${JSON.stringify(name)}` }
  }
  if (!Array.isArray(record.files) || record.files.some((file) => typeof file?.path !== 'string')) {
    return { ok: false, reason: 'record.files must be an array of { path, ... } objects' }
  }
  const source = record.source
  if (typeof source?.owner !== 'string' || typeof source?.repo !== 'string' || typeof source?.resolvedCommit !== 'string') {
    return { ok: false, reason: 'record.source must carry owner, repo, and resolvedCommit' }
  }
  return { ok: true }
}

/** Return the skill-relative path for a locked absolute file path, or null. */
export function relativeToSkill(skillsRoot, skillName, absolutePath) {
  const skillDir = resolve(skillsRoot, skillName)
  const rel = relative(skillDir, absolutePath)
  if (rel === '' || rel.startsWith('..') || rel.startsWith(sep) || dirname(rel) === '..') return null
  return rel
}

export { LOCK_FILE_NAME }
