/**
 * dsh-plugin-skill-installer
 *
 * The skill-installation faucet for DeepSeek Harness. Registers four tools on
 * `ctx.tools`:
 *
 *   - skill_install: GitHub repo -> validate -> security review -> install
 *     into a DSH skills directory, pinned to a commit and recorded in
 *     skills-lock.json
 *   - skill_list:   verify locked installs (sha256) and report untracked skills
 *   - skill_update: re-resolve the locked ref, re-validate, replace files
 *   - skill_remove: delete exactly the lock-listed files, prune empty dirs
 *
 * A `tools/pre-execute` guard asks for approval before any call that writes
 * or deletes files; `dry_run: true` calls skip the approval because they
 * write nothing. The installer itself uses only Node built-ins (fetch, zlib,
 * fs, crypto), so the bundle has no third-party dependencies.
 *
 * Installed skills land in the directories DSH's own filesystem skill
 * provider scans: user scope = $DSH_HOME/skills (DSH_HOME or ~/.dsh),
 * project scope = <cwd>/.dsh/skills.
 */

import { join } from 'node:path'
import { createInstaller } from './tools/installer.js'
import { createToolDefinitions } from './tools/definitions.js'
import { WRITE_TOOLS } from './tools/constants.js'

/** Cordis plugin name. */
export const name = 'skill-installer'
/** Services this plugin mounts onto. */
export const inject = ['tools']

const DRY_RUN_ESCAPE = 'dry_run'

/** Localized approval prompt for mutating calls. */
function approvalDecision(exec, installer) {
  const root = installer.skillsRoot(exec.arguments?.scope ?? 'user')
  const subject = exec.name === 'skill_remove'
    ? `"${String(exec.arguments?.skill ?? '')}"`
    : exec.name === 'skill_install'
      ? String(exec.arguments?.repo ?? '')
      : String(exec.arguments?.skill ?? '')
  return {
    kind: 'ask',
    reason: `${exec.name} will modify skills under ${root}`,
    displayReason: {
      en: `${exec.name} (${subject}) will write to the skills directory ${root}. Allow?`,
      zh: `${exec.name}（${subject}）将写入技能目录 ${root}，是否允许？`,
    },
  }
}

export function apply(ctx) {
  const installer = createInstaller()
  const disposers = []

  for (const definition of createToolDefinitions(installer)) {
    disposers.push(ctx.tools.register(definition))
  }

  disposers.push(ctx.on('tools/pre-execute', async (exec, next) => {
    if (!WRITE_TOOLS.has(exec.name)) return next()
    const args = exec.arguments
    if (args !== null && typeof args === 'object' && args[DRY_RUN_ESCAPE] === true) return next()
    return approvalDecision(exec, installer)
  }, { prepend: true }))

  ctx.effect(() => () => {
    for (const dispose of disposers) dispose()
  }, 'skill-installer cleanup')

  ctx.logger?.info(`dsh-plugin-skill-installer: tools ready; user skills root is ${join(installer.homeDir, 'skills')}`)
}
