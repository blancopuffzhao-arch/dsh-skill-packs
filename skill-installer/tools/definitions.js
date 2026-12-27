/**
 * Tool definitions for the four installer tools.
 *
 * Definitions are plain objects matching the shape `ctx.tools.register`
 * accepts: name/description, a raw JSON Schema `parameters`, a canonical
 * `output` declaration, and an async `execute`. The bundle stays
 * dependency-free, so argument validation and error shaping happen here
 * instead of inside a first-party `defineTool` wrapper.
 * @module tools/definitions
 */

import {
  CODES,
  InstallerError,
} from './errors.js'
import { findingsToMessages } from './security.js'
import {
  TOOL_INSTALL,
  TOOL_LIST,
  TOOL_REMOVE,
  TOOL_UPDATE,
} from './constants.js'

/** Canonical output schema shared by all four tools. */
const RESULT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'action', 'message', 'skills', 'warnings', 'security', 'dryRun'],
  properties: {
    ok: { type: 'boolean', description: 'Whether the operation succeeded.' },
    action: { type: 'string', description: 'The operation that ran (install, install-dry-run, list, update, update-dry-run, remove, or error).' },
    code: { type: 'string', description: 'Stable error code, present only when ok is false.' },
    message: { type: 'string', description: 'One-line human-readable summary.' },
    skills: {
      type: 'array',
      description: 'Per-skill results.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'status', 'message'],
        properties: {
          name: { type: 'string', description: 'Skill name.' },
          status: { type: 'string', description: 'installed | would-install | updated | would-update | up-to-date | removed | ok | modified | missing | untracked | corrupt-lock | removed-upstream | rejected.' },
          message: { type: 'string', description: 'Detail for this skill.' },
          path: { type: 'string', description: 'Installation directory, when applicable.' },
          version: { type: 'string', description: 'Resolved commit SHA, when applicable.' },
        },
      },
    },
    warnings: { type: 'array', description: 'Non-fatal warnings.', items: { type: 'string' } },
    security: {
      type: 'object',
      additionalProperties: false,
      required: ['reviewedFiles', 'skippedFiles', 'blocked', 'findings'],
      properties: {
        reviewedFiles: { type: 'integer', description: 'Text files the security review inspected.' },
        skippedFiles: { type: 'integer', description: 'Files skipped (binary or over the size cap).' },
        blocked: { type: 'boolean', description: 'Whether the review blocked the archive.' },
        findings: { type: 'array', items: { type: 'string' }, description: 'Human-readable finding lines; empty when clean.' },
      },
    },
    dryRun: { type: 'boolean', description: 'Whether this was a dry run (nothing written).' },
  },
}

/** Structured error result so the model can act on domain failures. */
function errorResult(action, error, args) {
  const blocked = error instanceof InstallerError && error.code === CODES.SECURITY_BLOCKED
  const findings = blocked && Array.isArray(error.details?.findings)
    ? findingsToMessages(error.details.findings)
    : []
  return {
    ok: false,
    action,
    code: error instanceof InstallerError ? error.code : CODES.IO_ERROR,
    message: error.message,
    skills: [],
    warnings: [],
    security: { reviewedFiles: 0, skippedFiles: 0, blocked, findings },
    dryRun: args?.dry_run === true,
  }
}

function summaryText(value) {
  const lines = [value.message]
  for (const skill of value.skills) {
    lines.push(`- [${skill.status}] ${skill.name}: ${skill.message}`)
  }
  if (value.warnings.length > 0) {
    lines.push('', 'warnings:')
    for (const warning of value.warnings) lines.push(`- ${warning}`)
  }
  lines.push('', '```json', JSON.stringify(value, null, 2), '```')
  return lines.join('\n')
}

function renderResult(_args, value) {
  return [{ type: 'text', text: summaryText(value) }]
}

function genericCard(title) {
  return { card: 'generic', title }
}

/**
 * Wrap one installer operation: invalid arguments fail the call (the model
 * corrects them), every other InstallerError becomes a structured ok:false
 * result, and cancellation is re-thrown.
 */
function run(installer, action, args, exec, operation) {
  return operation().catch((error) => {
    if (error?.name === 'AbortError') throw error
    if (error instanceof InstallerError) {
      if (error.code === CODES.INVALID_ARGS || error.code === CODES.REPO_SPEC_INVALID) throw error
      return errorResult(action, error, args)
    }
    throw error
  })
}

/**
 * Build the four tool definitions bound to one installer instance.
 * @param {ReturnType<import('./installer.js').createInstaller>} installer
 */
export function createToolDefinitions(installer) {
  return [
    {
      name: TOOL_INSTALL,
      description: 'Install one or more agent skills from a GitHub repository into the DSH skills directory (user scope by default, or the current project). The repository is pinned to a commit, every SKILL.md is validated, all text files pass a security review, and a version-locking skills-lock.json records the install. Accepts a root SKILL.md, skills/<name>/SKILL.md, or bundle directories like <bundle>/skills/<name>/SKILL.md; refuses repositories without any of them. Use dry_run to preview before writing.',
      parameters: {
        type: 'object',
        properties: {
          repo: {
            type: 'string',
            description: 'GitHub repository as owner/repo, owner/repo@tag, or a full https://github.com/owner/repo URL.',
          },
          scope: {
            type: 'string',
            enum: ['user', 'project'],
            description: 'Where to install. "user" writes to the user skills directory ($DSH_HOME/skills); "project" writes to .dsh/skills under the current working directory. Defaults to "user".',
          },
          dry_run: {
            type: 'boolean',
            description: 'When true, download and validate everything but write nothing. Defaults to false.',
          },
        },
        required: ['repo'],
      },
      output: { schema: RESULT_SCHEMA, render: renderResult },
      timeoutMs: 120_000,
      presentCall: (args) => genericCard(`Install skill from ${String(args?.repo ?? '')}`.trim()),
      execute(args, exec) {
        return run(installer, 'install', args ?? {}, exec, () => installer.install(args ?? {}, exec?.signal))
      },
    },
    {
      name: TOOL_LIST,
      description: 'List skills installed by the skill installer in one scope: reads skills-lock.json, verifies each locked file against its recorded sha256, and reports untracked skills found on disk.',
      parameters: {
        type: 'object',
        properties: {
          scope: {
            type: 'string',
            enum: ['user', 'project'],
            description: 'Which skills directory to list. Defaults to "user".',
          },
        },
      },
      output: { schema: RESULT_SCHEMA, render: renderResult },
      presentCall: () => genericCard('List installed skills'),
      execute(args, exec) {
        return run(installer, 'list', args ?? {}, exec, () => installer.list(args ?? {}))
      },
    },
    {
      name: TOOL_UPDATE,
      description: 'Update installed skills to the latest commit of their locked source. Pass an installed skill name or "all". Skills already at the locked commit are reported up-to-date; everything is re-validated and re-reviewed before files change. Use dry_run to preview.',
      parameters: {
        type: 'object',
        properties: {
          skill: {
            type: 'string',
            description: 'Installed skill name to update, or "all" for every locked skill.',
          },
          scope: {
            type: 'string',
            enum: ['user', 'project'],
            description: 'Which skills directory to update. Defaults to "user".',
          },
          dry_run: {
            type: 'boolean',
            description: 'When true, resolve and validate updates but write nothing. Defaults to false.',
          },
        },
        required: ['skill'],
      },
      output: { schema: RESULT_SCHEMA, render: renderResult },
      timeoutMs: 120_000,
      presentCall: (args) => genericCard(`Update skill ${String(args?.skill ?? '')}`.trim()),
      execute(args, exec) {
        return run(installer, 'update', args ?? {}, exec, () => installer.update(args ?? {}, exec?.signal))
      },
    },
    {
      name: TOOL_REMOVE,
      description: 'Remove an installed skill. Deletes exactly the files listed in skills-lock.json for that skill, prunes empty directories, and drops the lock entry; files that are not tracked are left alone.',
      parameters: {
        type: 'object',
        properties: {
          skill: {
            type: 'string',
            description: 'Name of the installed skill to remove.',
          },
          scope: {
            type: 'string',
            enum: ['user', 'project'],
            description: 'Which skills directory to remove from. Defaults to "user".',
          },
        },
        required: ['skill'],
      },
      output: { schema: RESULT_SCHEMA, render: renderResult },
      presentCall: (args) => genericCard(`Remove skill ${String(args?.skill ?? '')}`.trim()),
      execute(args, exec) {
        return run(installer, 'remove', args ?? {}, exec, () => installer.remove(args ?? {}))
      },
    },
  ]
}
