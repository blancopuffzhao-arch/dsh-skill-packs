/**
 * dsh-plugin-ui-ux-pro-max
 *
 * A zero-dependency DSH skill bundle. It registers one bundled skill provider
 * on `ctx.skills` that serves the packaged `ui-ux-pro-max` skill directory
 * (SKILL.md + references/ + data/ + upstream runtime scripts).
 *
 * Ported from nextlevelbuilder/ui-ux-pro-max-skill (MIT, commit
 * 6232af2d96dd32274d7fbbac67c3ae3f3fffc71d, skill.json version 2.15.0).
 * See UPSTREAM.md and LICENSE.
 *
 * The provider shape mirrors the shipped `@deepseek-ai/dsh-skill-office`
 * bundled provider (`packages/skill/skill-office/src/index.ts`).
 */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Cordis plugin name. */
export const name = 'ui-ux-pro-max-skill'
/** Registry used by the bundled provider. */
export const inject = ['skills']

const PROVIDER_NAME = 'dsh-plugin-ui-ux-pro-max'
const SKILL_NAME = 'ui-ux-pro-max'
/** BUNDLED_SKILL_RANK from @deepseek-ai/dsh-skill; hardcoded to keep this bundle dependency-free. */
const SKILL_RANK = 600
/** Packaged skill directory served with resourceBase so the model resolves references/data/scripts. */
const SKILL_DIR = fileURLToPath(new URL('./skills/ui-ux-pro-max/', import.meta.url))
const SKILL_FILE = join(SKILL_DIR, 'SKILL.md')

const INVOCATION = { modelInvocable: true, userInvocable: true }

/**
 * Parse the fixed frontmatter shape this bundle ships:
 *   ---
 *   name: ui-ux-pro-max
 *   description: "..."   (single line, double-quoted, no unescaped `"` inside)
 *   user-invocable: true
 *   ---
 * Returns { description, content } where content is the body after frontmatter.
 */
function parseSkill(raw) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (!frontmatter) throw new Error(`dsh-plugin-ui-ux-pro-max: ${SKILL_FILE} has no YAML frontmatter`)
  const fm = frontmatter[1]
  const nameMatch = /^name:\s*(.+?)\s*$/m.exec(fm)
  const descMatch = /^description:\s*"([^"]*)"\s*$/m.exec(fm)
  if (!nameMatch || nameMatch[1] !== SKILL_NAME) {
    throw new Error(`dsh-plugin-ui-ux-pro-max: ${SKILL_FILE} frontmatter name must be "${SKILL_NAME}"`)
  }
  const description = descMatch?.[1]
  if (typeof description !== 'string' || description.length === 0 || description.length > 500) {
    throw new Error('dsh-plugin-ui-ux-pro-max: SKILL.md frontmatter description missing or not within 1..500 characters')
  }
  return { description, content: raw.slice(frontmatter[0].length).trim() }
}

async function readSkill(signal) {
  const raw = await readFile(SKILL_FILE, { encoding: 'utf8', signal })
  return parseSkill(raw)
}

/**
 * Register the packaged `ui-ux-pro-max` skill. The file is static, so a
 * missing or unreadable SKILL.md omits the skill from a complete catalog and
 * a failed load returns undefined (mirrors the office provider's persistent
 * failure handling for bundled assets).
 */
export function apply(ctx) {
  let reportedFailure = false
  const reportOnce = (error) => {
    if (reportedFailure) return
    reportedFailure = true
    ctx.logger?.warn(`dsh-plugin-ui-ux-pro-max: skill "${SKILL_NAME}" is unavailable: ${String(error)}`)
  }

  ctx.skills.registerProvider((control) => ({
    name: PROVIDER_NAME,
    async list(options) {
      try {
        const { description } = await readSkill(options?.signal)
        reportedFailure = false
        return [{
          name: SKILL_NAME,
          description,
          invocation: INVOCATION,
          provider: PROVIDER_NAME,
          source: 'bundled',
          rank: SKILL_RANK,
          resourceBase: { kind: 'directory', path: SKILL_DIR },
          locator: SKILL_FILE,
        }]
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        reportOnce(error)
        return []
      }
    },
    async get(candidate, options) {
      const { rank: _rank, locator: _locator, ...summary } = candidate
      try {
        const { content } = await readSkill(options?.signal)
        return { ...summary, content }
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        control.invalidate()
        return undefined
      }
    },
  }))
}
