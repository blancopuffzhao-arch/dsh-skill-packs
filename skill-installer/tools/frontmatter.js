/**
 * SKILL.md frontmatter parsing and validation.
 *
 * Parses the flat `key: value` YAML subset DSH skill frontmatter uses in
 * practice (scalar values, JSON values for `metadata`), then validates against
 * the same grammar as DSH's filesystem skill provider: kebab-case name,
 * 1..500-character description, a whitelist of optional keys, and the legacy
 * invocation keys DSH itself rejects.
 * @module tools/frontmatter
 */

import {
  FRONTMATTER_ALLOWED_KEYS,
  FRONTMATTER_LEGACY_KEYS,
  MAX_SKILL_DESCRIPTION,
  SKILL_NAME_PATTERN,
} from './constants.js'
import { CODES, InstallerError } from './errors.js'

const KEY_PATTERN = /^[A-Za-z][A-Za-z0-9-]*$/u

/** @param {string} raw */
function parseScalar(raw) {
  const value = raw.trim()
  if (value === '') return ''
  if (value === 'true') return true
  if (value === 'false') return false
  if (/^-?\d+$/u.test(value)) return Number.parseInt(value, 10)
  if (/^-?\d*\.\d+$/u.test(value)) return Number.parseFloat(value)
  if (value.startsWith('"') && value.endsWith('"') && value.length >= 2) {
    const inner = value.slice(1, -1)
    return inner.replaceAll('\\"', '"').replaceAll('\\n', '\n')
  }
  if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
    try {
      return JSON.parse(value)
    } catch {
      return value
    }
  }
  return value
}

/**
 * Parse YAML frontmatter into a plain data object.
 * @param {string} raw full SKILL.md text
 * @returns {{ data: Record<string, unknown>, body: string } | null} null when there is no frontmatter block
 * @throws {InstallerError} on malformed frontmatter
 */
export function parseFrontmatter(raw) {
  if (!raw.startsWith('---')) return null
  const firstEnd = raw.indexOf('\n')
  if (firstEnd === -1 || raw.slice(0, firstEnd).replace(/\r$/u, '') !== '---') return null
  const closing = /\r?\n---(?:[ \t]*)(?:\r?\n|$)/u.exec(raw.slice(firstEnd))
  if (closing === null) {
    throw new InstallerError(CODES.FRONTMATTER_INVALID, 'SKILL.md starts with --- but has no closing --- frontmatter delimiter')
  }
  const block = raw.slice(firstEnd + 1, firstEnd + closing.index)
  const body = raw.slice(firstEnd + closing.index + closing[0].length)
  const data = {}
  const lines = block.split(/\r?\n/u)
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    const content = line.trim()
    if (content === '' || content.startsWith('#')) continue
    const separator = content.indexOf(':')
    if (separator === -1) {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `SKILL.md frontmatter line ${index + 2} is not a "key: value" pair: ${JSON.stringify(content)}`)
    }
    const key = content.slice(0, separator).trim()
    if (!KEY_PATTERN.test(key)) {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `SKILL.md frontmatter line ${index + 2} has an invalid key: ${JSON.stringify(key)}`)
    }
    if (Object.hasOwn(data, key)) {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `SKILL.md frontmatter repeats the key "${key}"`)
    }
    data[key] = parseScalar(content.slice(separator + 1))
  }
  return { data, body }
}

/**
 * Validate parsed frontmatter against the DSH skill grammar.
 * @param {{ data: Record<string, unknown> }} parsed
 * @param {string} where human-readable source label for error messages
 * @returns {{ name: string, description: string }}
 */
export function validateFrontmatter(parsed, where = 'SKILL.md') {
  const data = parsed.data
  for (const key of Object.keys(data)) {
    if (FRONTMATTER_LEGACY_KEYS.has(key)) {
      throw new InstallerError(
        CODES.FRONTMATTER_INVALID,
        `${where}: frontmatter key "${key}" is unsupported by DSH; use "${FRONTMATTER_LEGACY_KEYS.get(key)}" instead`,
      )
    }
    if (!FRONTMATTER_ALLOWED_KEYS.has(key)) {
      throw new InstallerError(
        CODES.FRONTMATTER_INVALID,
        `${where}: frontmatter key "${key}" is not in the allowed set (${[...FRONTMATTER_ALLOWED_KEYS].join(', ')})`,
      )
    }
  }
  const name = data.name
  if (typeof name !== 'string' || !SKILL_NAME_PATTERN.test(name)) {
    throw new InstallerError(
      CODES.FRONTMATTER_INVALID,
      `${where}: frontmatter "name" must be a kebab-case skill name like "my-skill", got ${JSON.stringify(name)}`,
    )
  }
  const description = data.description
  if (typeof description !== 'string' || description.length === 0 || description.length > MAX_SKILL_DESCRIPTION) {
    throw new InstallerError(
      CODES.FRONTMATTER_INVALID,
      `${where}: frontmatter "description" must be a string of 1..${MAX_SKILL_DESCRIPTION} characters`,
    )
  }
  for (const key of ['whenToUse']) {
    if (Object.hasOwn(data, key) && typeof data[key] !== 'string') {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `${where}: frontmatter "${key}" must be a string`)
    }
  }
  for (const key of ['disable-model-invocation', 'user-invocable']) {
    if (Object.hasOwn(data, key) && typeof data[key] !== 'boolean') {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `${where}: frontmatter "${key}" must be a boolean`)
    }
  }
  if (Object.hasOwn(data, 'metadata')) {
    const metadata = data.metadata
    if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `${where}: frontmatter "metadata" must be a plain object`)
    }
  }
  return { name, description }
}
