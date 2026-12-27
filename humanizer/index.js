/**
 * dsh-plugin-humanizer
 *
 * A zero-dependency DSH skill bundle. It registers one bundled skill provider
 * on `ctx.skills` that serves the packaged `humanizer` skill directory
 * (SKILL.md only; the upstream skill is pure instructions).
 *
 * Ported from blader/humanizer (MIT, commit 772ddef05eaca885ea74a24eb3ff56c96a200a3b,
 * tag v5.0.2). See UPSTREAM.md and LICENSE.
 *
 * The provider shape mirrors the shipped `@deepseek-ai/dsh-skill-office`
 * bundled provider (`packages/skill/skill-office/src/index.ts`).
 */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Cordis plugin name. */
export const name = 'humanizer-skill'
/** Registry used by the bundled provider. */
export const inject = ['skills']

const PROVIDER_NAME = 'dsh-plugin-humanizer'
const SKILL_NAME = 'humanizer'
/** BUNDLED_SKILL_RANK from @deepseek-ai/dsh-skill; hardcoded to keep this bundle dependency-free. */
const SKILL_RANK = 600
/** Packaged skill directory served with resourceBase so the model resolves the skill files. */
const SKILL_DIR = fileURLToPath(new URL('./skills/humanizer/', import.meta.url))
const SKILL_FILE = join(SKILL_DIR, 'SKILL.md')

const INVOCATION = { modelInvocable: true, userInvocable: true }

/**
 * Parse the fixed frontmatter shape this bundle ships:
 *   ---
 *   name: humanizer
 *   description: "..."   (single line, double-quoted, no unescaped `"` inside)
 *   user-invocable: true
 *   ---
 * Returns { description, content } where content is the body after frontmatter.
 */
function parseSkill(raw) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (!frontmatter) throw new Error(`dsh-plugin-humanizer: ${SKILL_FILE} has no YAML frontmatter`)
  const fm = frontmatter[1]
  const nameMatch = /^name:\s*(.+?)\s*$/m.exec(fm)
  const descMatch = /^description:\s*"([^"]*)"\s*$/m.exec(fm)
  if (!nameMatch || nameMatch[1] !== SKILL_NAME) {
    throw new Error(`dsh-plugin-humanizer: ${SKILL_FILE} frontmatter name must be "${SKILL_NAME}"`)
  }
  const description = descMatch?.[1]
  if (typeof description !== 'string' || description.length === 0 || description.length > 500) {
    throw new Error('dsh-plugin-humanizer: SKILL.md frontmatter description missing or not within 1..500 characters')
  }
  return { description, content: raw.slice(frontmatter[0].length).trim() }
}

async function readSkill(signal) {
  const raw = await readFile(SKILL_FILE, { encoding: 'utf8', signal })
  return parseSkill(raw)
}

/**
 * Register the packaged `humanizer` skill. The file is static, so a
 * missing or unreadable SKILL.md omits the skill from a complete catalog and
 * a failed load returns undefined (mirrors the office provider's persistent
 * failure handling for bundled assets).
 */
export function apply(ctx) {
  let reportedFailure = false
  const reportOnce = (error) => {
    if (reportedFailure) return
    reportedFailure = true
    ctx.logger?.warn(`dsh-plugin-humanizer: skill "${SKILL_NAME}" is unavailable: ${String(error)}`)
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
