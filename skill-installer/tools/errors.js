/**
 * Structured installer errors. Every failure the model can act on carries a
 * stable `code`; messages stay human-readable.
 * @module tools/errors
 */

const CODES = Object.freeze({
  INVALID_ARGS: 'INVALID_ARGS',
  REPO_SPEC_INVALID: 'REPO_SPEC_INVALID',
  REPO_NOT_FOUND: 'REPO_NOT_FOUND',
  REF_NOT_FOUND: 'REF_NOT_FOUND',
  DOWNLOAD_FAILED: 'DOWNLOAD_FAILED',
  EXTRACT_FAILED: 'EXTRACT_FAILED',
  NO_SKILL_FOUND: 'NO_SKILL_FOUND',
  FRONTMATTER_INVALID: 'FRONTMATTER_INVALID',
  SECURITY_BLOCKED: 'SECURITY_BLOCKED',
  ALREADY_INSTALLED: 'ALREADY_INSTALLED',
  NOT_INSTALLED: 'NOT_INSTALLED',
  LOCK_ERROR: 'LOCK_ERROR',
  IO_ERROR: 'IO_ERROR',
})

export class InstallerError extends Error {
  /**
   * @param {string} code one of the CODES values
   * @param {string} message human-readable explanation
   * @param {{ cause?: unknown, details?: unknown }} [options]
   */
  constructor(code, message, options = {}) {
    super(message, options.cause === undefined ? {} : { cause: options.cause })
    this.name = 'InstallerError'
    this.code = code
    if (options.details !== undefined) this.details = options.details
  }
}

export { CODES }
