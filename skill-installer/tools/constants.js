/**
 * Shared constants for dsh-plugin-skill-installer.
 * @module tools/constants
 */

/** Tool names registered on ctx.tools. */
export const TOOL_INSTALL = 'skill_install'
export const TOOL_LIST = 'skill_list'
export const TOOL_UPDATE = 'skill_update'
export const TOOL_REMOVE = 'skill_remove'

/** Tools whose execution mutates the skills directory and therefore asks for approval. */
export const WRITE_TOOLS = new Set([TOOL_INSTALL, TOOL_UPDATE, TOOL_REMOVE])

/** Name of the version-locking lock file stored at the root of each skills directory. */
export const LOCK_FILE_NAME = 'skills-lock.json'

/** Lock file format version written by this plugin. */
export const LOCK_VERSION = 1

/** DSH skill names must be kebab-case: lowercase letters, digits, single hyphens. */
export const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Maximum accepted SKILL.md frontmatter description length (characters). */
export const MAX_SKILL_DESCRIPTION = 500

/**
 * Frontmatter keys accepted by DSH's own filesystem skill provider plus the
 * required name/description pair. Anything else fails validation.
 */
export const FRONTMATTER_ALLOWED_KEYS = new Set([
  'name',
  'description',
  'whenToUse',
  'disable-model-invocation',
  'user-invocable',
  'metadata',
])

/**
 * Legacy invocation keys DSH's own parser rejects outright; the installer
 * reports the same error with the canonical replacement.
 */
export const FRONTMATTER_LEGACY_KEYS = new Map([
  ['disableModelInvocation', 'disable-model-invocation'],
  ['modelInvocable', 'disable-model-invocation'],
  ['userInvocable', 'user-invocable'],
])

/** Size limits. */
export const MAX_TARBALL_BYTES = 64 * 1024 * 1024 // 64 MiB compressed
export const MAX_EXTRACTED_BYTES = 128 * 1024 * 1024 // total uncompressed
export const MAX_FILES_PER_TARBALL = 2048
export const MAX_REVIEW_FILE_BYTES = 1024 * 1024 // per-file security review cap

/** HTTP timeout for GitHub API and codeload requests. */
export const HTTP_TIMEOUT_MS = 30_000

/** Default GitHub endpoints (overridable for tests and enterprise mirrors). */
export const GITHUB_API_BASE = 'https://api.github.com'
export const GITHUB_TARBALL_BASE = 'https://codeload.github.com'

/** Install scope: user-level skills directory or the current project. */
export const SCOPES = ['user', 'project']

/** Directory name of project-scoped DSH skills. */
export const PROJECT_SKILLS_DIR = '.dsh'
