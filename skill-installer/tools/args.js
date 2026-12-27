/**
 * Model-argument validation and GitHub repo spec parsing.
 *
 * The bundle registers raw tool definitions (no external deps), so argument
 * validation happens here instead of inside a first-party `defineTool` wrapper.
 * @module tools/args
 */

import { CODES, InstallerError } from './errors.js'
import { SCOPES } from './constants.js'

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Normalize and validate shared arguments.
 * @param {unknown} args model-supplied arguments
 * @returns {{ scope: string, dryRun: boolean }}
 */
export function checkSharedArgs(args) {
  if (!isPlainObject(args)) {
    throw new InstallerError(CODES.INVALID_ARGS, 'arguments must be a JSON object')
  }
  const scope = args.scope ?? 'user'
  if (!SCOPES.includes(scope)) {
    throw new InstallerError(CODES.INVALID_ARGS, `scope must be one of ${SCOPES.join('/')}, got ${JSON.stringify(args.scope)}`)
  }
  const dryRun = args.dry_run ?? false
  if (typeof dryRun !== 'boolean') {
    throw new InstallerError(CODES.INVALID_ARGS, 'dry_run must be a boolean')
  }
  return { scope, dryRun }
}

function checkRepo(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') {
    throw new InstallerError(CODES.INVALID_ARGS, 'repo must be a non-empty string (owner/repo[@tag] or a GitHub URL)')
  }
  return raw.trim()
}

/** @param {unknown} args */
export function checkInstallArgs(args) {
  const shared = checkSharedArgs(args)
  return { ...shared, repo: checkRepo(args.repo) }
}

/** @param {unknown} args */
export function checkUpdateArgs(args) {
  const shared = checkSharedArgs(args)
  const skill = args.skill
  if (typeof skill !== 'string' || skill.trim() === '' || skill.trim() !== skill) {
    throw new InstallerError(CODES.INVALID_ARGS, 'skill must be a non-empty trimmed string: an installed skill name or "all"')
  }
  return { ...shared, skill }
}

/** @param {unknown} args */
export function checkRemoveArgs(args) {
  const shared = checkSharedArgs(args)
  const skill = args.skill
  if (typeof skill !== 'string' || skill.trim() === '' || skill.trim() !== skill) {
    throw new InstallerError(CODES.INVALID_ARGS, 'skill must be a non-empty trimmed string: an installed skill name')
  }
  return { ...shared, skill }
}

/**
 * Parse `owner/repo[@ref]` or a full GitHub URL into its components.
 * @param {string} spec raw repository spec
 * @returns {{ owner: string, repo: string, ref: string | undefined, url: string }}
 */
export function parseRepoSpec(spec) {
  let trimmed = spec.trim().replace(/\.git$/u, '')
  const urlMatch = /^https?:\/\/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)(?:\/tree\/([^/?#]+))?\/?$/u.exec(trimmed)
  if (urlMatch !== null) {
    const [, owner, repo, ref] = urlMatch
    return {
      owner: owner.toLowerCase(),
      repo: repo.toLowerCase(),
      ref: ref === undefined ? undefined : decodeURIComponent(ref),
      url: `https://github.com/${owner}/${repo}`,
    }
  }
  const plain = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:@([^@/?#]+))?$/u.exec(trimmed)
  if (plain === null) {
    throw new InstallerError(CODES.REPO_SPEC_INVALID, `cannot parse repository "${spec}": expected owner/repo[@tag] or a GitHub URL`)
  }
  const [, owner, repo, ref] = plain
  return {
    owner: owner.toLowerCase(),
    repo: repo.toLowerCase(),
    ref,
    url: `https://github.com/${owner}/${repo}`,
  }
}
