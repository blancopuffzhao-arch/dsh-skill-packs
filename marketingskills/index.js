/**
 * dsh-plugin-marketingskills
 *
 * A zero-dependency DSH skill bundle. It registers one bundled skill provider
 * on `ctx.skills` that serves six packaged marketing skills (cro, copywriting,
 * seo-audit, content-strategy, pricing, marketing-loops), each with its own
 * SKILL.md and references/ directory (cro additionally ships a scripts/ helper).
 *
 * Ported from coreyhaines31/marketingskills (MIT, commit 52e78c716af775e50b80f72025413872aa0b09b5,
 * tag v2.14.65). See UPSTREAM.md and LICENSE.
 *
 * The provider shape mirrors the shipped `@deepseek-ai/dsh-skill-office`
 * bundled provider (`packages/skill/skill-office/src/index.ts`).
 */

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Cordis plugin name. */
export const name = 'marketingskills-skill'
/** Registry used by the bundled provider. */
export const inject = ['skills']

const PROVIDER_NAME = 'dsh-plugin-marketingskills'
/** BUNDLED_SKILL_RANK from @deepseek-ai/dsh-skill; hardcoded to keep this bundle dependency-free. */
const SKILL_RANK = 600
/** Skill names shipped by this bundle, in display order. */
const SKILLS = ['cro', 'copywriting', 'seo-audit', 'content-strategy', 'pricing', 'marketing-loops']
/** Packaged skills base directory. */
const SKILLS_BASE = fileURLToPath(new URL('./skills/', import.meta.url))
const ENTRY = new Map(SKILLS.map((skillName) => [
  skillName,
  { dir: join(SKILLS_BASE, skillName), file: join(SKILLS_BASE, skillName, 'SKILL.md') },
]))

const INVOCATION = { modelInvocable: true, userInvocable: true }

/**
 * Parse the fixed frontmatter shape this bundle ships:
 *   ---
 *   name: <skill-name>
 *   description: "..."   (single line, double-quoted, no unescaped `"` inside)
 *   user-invocable: true
 *   ---
 * Returns { description, content } where content is the body after frontmatter.
 */
function parseSkill(skillName, raw) {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw)
  if (!frontmatter) throw new Error(`dsh-plugin-marketingskills: ${skillName}/SKILL.md has no YAML frontmatter`)
  const fm = frontmatter[1]
  const nameMatch = /^name:\s*(.+?)\s*$/m.exec(fm)
  const descMatch = /^description:\s*"([^"]*)"\s*$/m.exec(fm)
  if (!nameMatch || nameMatch[1] !== skillName) {
    throw new Error(`dsh-plugin-marketingskills: ${skillName}/SKILL.md frontmatter name must be "${skillName}"`)
  }
  const description = descMatch?.[1]
  if (typeof description !== 'string' || description.length === 0 || description.length > 500) {
    throw new Error(`dsh-plugin-marketingskills: ${skillName}/SKILL.md frontmatter description missing or not within 1..500 characters`)
  }
  return { description, content: raw.slice(frontmatter[0].length).trim() }
}

async function readSkill(skillName, signal) {
  const entry = ENTRY.get(skillName)
  if (!entry) throw new Error(`dsh-plugin-marketingskills: unknown skill "${skillName}"`)
  const raw = await readFile(entry.file, { encoding: 'utf8', signal })
  return parseSkill(skillName, raw)
}

/**
 * Register the six packaged marketing skills. The files are static, so a
 * missing or unreadable SKILL.md omits that skill from a complete catalog
 * (with a one-time warning), and a failed get() returns undefined (mirrors the
 * office provider's persistent failure handling for bundled assets).
 */
export function apply(ctx) {
  const reported = new Set()
  const reportOnce = (skillName, error) => {
    if (reported.has(skillName)) return
    reported.add(skillName)
    ctx.logger?.warn(`dsh-plugin-marketingskills: skill "${skillName}" is unavailable: ${String(error)}`)
  }

  ctx.skills.registerProvider((control) => ({
    name: PROVIDER_NAME,
    async list(options) {
      const results = []
      for (const skillName of SKILLS) {
        try {
          const { description } = await readSkill(skillName, options?.signal)
          reported.delete(skillName)
          results.push({
            name: skillName,
            description,
            invocation: INVOCATION,
            provider: PROVIDER_NAME,
            source: 'bundled',
            rank: SKILL_RANK,
            resourceBase: { kind: 'directory', path: ENTRY.get(skillName).dir },
            locator: ENTRY.get(skillName).file,
          })
        } catch (error) {
          if (error?.name === 'AbortError') throw error
          reportOnce(skillName, error)
        }
      }
      return results
    },
    async get(candidate, options) {
      const { rank: _rank, locator: _locator, ...summary } = candidate
      try {
        const { content } = await readSkill(candidate.name, options?.signal)
        return { ...summary, content }
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        control.invalidate()
        return undefined
      }
    },
  }))
}
