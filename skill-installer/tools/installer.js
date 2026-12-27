/**
 * Skill installer orchestration: install, list, update, and remove.
 *
 * Pure Node built-ins only (fs, crypto, os, path). The GitHub client and the
 * filesystem root are injectable so the unit tests run the real code paths
 * against fixtures in a temporary directory.
 * @module tools/installer
 */

import { createHash } from 'node:crypto'
import { mkdir, readFile, readdir, rm, rmdir, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { checkInstallArgs, checkRemoveArgs, checkSharedArgs, checkUpdateArgs, parseRepoSpec } from './args.js'
import { CODES, InstallerError } from './errors.js'
import { createGitHub } from './github.js'
import { parseFrontmatter, validateFrontmatter } from './frontmatter.js'
import { checkRecordShape, lockedFilePath, readLock, writeLock } from './lockfile.js'
import { findingsToMessages, reviewFiles } from './security.js'
import { extractTarGz, stripCommonRoot } from './tar.js'
import { LOCK_FILE_NAME } from './constants.js'

const LICENSE_FILE_PATTERN = /^LICENSE(?:\.|$)/iu

/**
 * @param {object} [options]
 * @param {typeof fetch} [options.fetchImpl] injectable fetch (tests)
 * @param {string} [options.apiBase]
 * @param {string} [options.tarballBase]
 * @param {string} [options.homeDir] DSH home directory (defaults to $DSH_HOME or ~/.dsh)
 * @param {string} [options.cwd] working directory for the project scope
 * @param {() => string} [options.now] clock for timestamps
 */
export function createInstaller(options = {}) {
  const homeDir = options.homeDir ?? (process.env.DSH_HOME || join(homedir(), '.dsh'))
  const cwd = options.cwd ?? process.cwd()
  const now = options.now ?? (() => new Date().toISOString())
  const github = createGitHub({
    fetchImpl: options.fetchImpl,
    apiBase: options.apiBase,
    tarballBase: options.tarballBase,
  })

  /** Serialize all lock-file and skills-directory mutations. */
  let chain = Promise.resolve()
  const serialized = (work) => {
    const run = chain.then(work, work)
    chain = run.then(() => {}, () => {})
    return run
  }

  /** @param {string} scope */
  function skillsRoot(scope) {
    if (scope === 'project') return join(cwd, '.dsh', 'skills')
    return join(homeDir, 'skills')
  }

  function sha256(buffer) {
    return createHash('sha256').update(buffer).digest('hex')
  }

  /** @returns {{ name: string, path: string }}[] directories in the skills root */
  async function listSkillDirectories(root) {
    let entries
    try {
      entries = await readdir(root, { withFileTypes: true })
    } catch (error) {
      if (error?.code === 'ENOENT') return []
      throw new InstallerError(CODES.IO_ERROR, `cannot list skills directory ${root}: ${error.message}`, { cause: error })
    }
    return entries
      .filter((entry) => entry.isDirectory() || (entry.isFile() && entry.name.endsWith('.md')))
      .filter((entry) => entry.name !== LOCK_FILE_NAME)
      .filter((entry) => !entry.name.startsWith('.'))
      .map((entry) => ({ name: entry.name, path: join(root, entry.name) }))
  }

  /**
   * Locate installable skills in an extracted repository.
   *
   * Accepted layouts, in priority order:
   *   1. SKILL.md at the repository root (single skill)
   *   2. skills/<name>/SKILL.md (one or more skills)
   *   3. <bundle>/skills/<name>/SKILL.md (bundle directories, as published by
   *      the dsh-skill-packs monorepo)
   * @param {Array<{ path: string, data: Buffer }>} files stripped repository files
   * @returns {{ layout: 'root' | 'skills-dir' | 'bundle-dir', label: string, entries: Array<{ path: string, data: Buffer }>, dir?: string }[]}
   */
  function locateSkills(files) {
    if (files.some((file) => file.path === 'SKILL.md')) {
      return [{ layout: 'root', label: 'SKILL.md at the repository root', entries: files }]
    }
    const byDir = new Map() // skills/<name> -> entries
    const byBundle = new Map() // <name> -> { bundle, entries }
    for (const file of files) {
      const direct = /^skills\/([^/]+)\/(.+)$/u.exec(file.path)
      if (direct !== null) {
        const [, dir] = direct
        if (!byDir.has(dir)) byDir.set(dir, [])
        byDir.get(dir).push({ path: direct[2], data: file.data })
        continue
      }
      const nested = /^([^/]+)\/skills\/([^/]+)\/(.+)$/u.exec(file.path)
      if (nested !== null) {
        const [, bundle, name] = nested
        if (!byBundle.has(name)) byBundle.set(name, { bundle, entries: [] })
        byBundle.get(name).entries.push({ path: nested[3], data: file.data })
      }
    }
    const candidates = []
    const claimed = new Set()
    for (const [dir, entries] of byDir) {
      if (entries.some((file) => file.path === 'SKILL.md')) {
        candidates.push({ layout: 'skills-dir', label: `skills/${dir}/SKILL.md`, dir, entries })
        claimed.add(dir)
      }
    }
    for (const [name, group] of byBundle) {
      if (claimed.has(name)) continue
      if (group.entries.some((file) => file.path === 'SKILL.md')) {
        candidates.push({ layout: 'bundle-dir', label: `${group.bundle}/skills/${name}/SKILL.md`, dir: name, bundle: group.bundle, entries: group.entries })
      }
    }
    if (candidates.length === 0) {
      throw new InstallerError(
        CODES.NO_SKILL_FOUND,
        'no SKILL.md found at the repository root, under skills/<name>/SKILL.md, or under <bundle>/skills/<name>/SKILL.md; this repository does not look like a DSH skill pack',
      )
    }
    return candidates
  }

  /**
   * Parse and validate one candidate's SKILL.md, then order entries with
   * SKILL.md first.
   * @param {{ label: string, layout: string, dir?: string, entries: Array<{ path: string, data: Buffer }> }} candidate
   * @returns {{ name: string, description: string, entries: Array<{ path: string, data: Buffer }>, warnings: string[] }}
   */
  function validateCandidate(candidate) {
    const skillFile = candidate.entries.find((file) => file.path === 'SKILL.md')
    if (skillFile === undefined) {
      throw new InstallerError(CODES.NO_SKILL_FOUND, `${candidate.label} is missing its SKILL.md file`)
    }
    const warnings = []
    const raw = skillFile.data.toString('utf8')
    const parsed = parseFrontmatter(raw)
    if (parsed === null) {
      throw new InstallerError(CODES.FRONTMATTER_INVALID, `${candidate.label} has no YAML frontmatter`)
    }
    const { name, description } = validateFrontmatter(parsed, candidate.label)
    if (candidate.dir !== undefined && candidate.dir !== name) {
      warnings.push(`skills/${candidate.dir}/SKILL.md declares name "${name}" (differs from its directory); installing as "${name}"`)
    }
    const entries = [skillFile, ...candidate.entries.filter((file) => file !== skillFile)]
    return { name, description, entries, warnings }
  }

  /**
   * The plan for one skill: everything computed before the first write.
   * @typedef {{ name: string, description: string, layout: string, entries: Array<{ path: string, data: Buffer, sha256: string, size: number }>,
   *   review: { reviewed: number, skipped: number, blocked: boolean, findings: Array<{ file: string, patterns: string[] }> },
   *   commit: string, ref: string | undefined, licenseFilePresent: boolean, licenseSpdx: string | null, warnings: string[] }} SkillPlan
   */

  /**
   * Download, extract, locate, validate, and review a repository.
   * @returns {{ plans: SkillPlan[], repoWarnings: string[] }}
   */
  async function prepareRepository({ owner, repo, ref, specUrl, signal }) {
    signal?.throwIfAborted()
    const info = await github.repoInfo(owner, repo, signal)
    signal?.throwIfAborted()
    const effectiveRef = ref ?? info.defaultBranch
    const commit = await github.resolveCommit(owner, repo, effectiveRef, signal)
    signal?.throwIfAborted()
    const tarball = await github.downloadTarball(owner, repo, commit, signal)
    signal?.throwIfAborted()
    const { files } = extractTarGz(tarball)
    const stripped = stripCommonRoot(files)
    const candidates = locateSkills(stripped)

    const repoWarnings = []
    const licenseFilePresent = stripped.some((file) => LICENSE_FILE_PATTERN.test(file.path))
    if (!licenseFilePresent && info.license === null) {
      repoWarnings.push(`repository ${owner}/${repo} ships no LICENSE file and no license metadata; installed anyway, recorded in the lock file`)
    }

    const plans = candidates.map((candidate) => {
      const { name, description, entries, warnings } = validateCandidate(candidate)
      const review = reviewFiles(entries)
      const prepared = entries.map((file) => ({
        path: file.path,
        data: file.data,
        sha256: sha256(file.data),
        size: file.data.length,
      }))
      return {
        name,
        description,
        layout: candidate.layout,
        entries: prepared,
        review,
        commit,
        ref: effectiveRef,
        licenseFilePresent,
        licenseSpdx: info.license,
        warnings,
        source: { owner, repo, ref: effectiveRef, resolvedCommit: commit, url: specUrl },
      }
    })
    if (plans.some((plan) => plan.review.blocked)) {
      const blocked = plans.filter((plan) => plan.review.blocked)
      const messages = blocked.flatMap((plan) =>
        findingsToMessages(plan.review.findings).map((message) => `${plan.name}: ${message}`))
      throw new InstallerError(
        CODES.SECURITY_BLOCKED,
        `security review blocked ${blocked.map((plan) => plan.name).join(', ')}: ${messages.join('; ')}`,
        { details: { findings: blocked.flatMap((plan) => plan.review.findings) } },
      )
    }
    return { plans, repoWarnings }
  }

  async function verifySkillDirectory(root, name, record) {
    const results = { exists: false, dir: join(root, name), files: { missing: [], modified: [], ok: [] } }
    let dirStat
    try {
      dirStat = await stat(results.dir)
    } catch (error) {
      if (error?.code === 'ENOENT') return results
      throw new InstallerError(CODES.IO_ERROR, `cannot stat skill directory ${results.dir}: ${error.message}`, { cause: error })
    }
    if (!dirStat.isDirectory()) {
      results.exists = true
      return results
    }
    results.exists = true
    for (const file of record.files) {
      const target = lockedFilePath(root, name, file.path)
      if (target === null) {
        results.files.missing.push(file.path)
        continue
      }
      try {
        const data = await readFile(target)
        if (sha256(data) !== file.sha256) results.files.modified.push(file.path)
        else results.files.ok.push(file.path)
      } catch (error) {
        if (error?.code === 'ENOENT') results.files.missing.push(file.path)
        else throw new InstallerError(CODES.IO_ERROR, `cannot read ${target}: ${error.message}`, { cause: error })
      }
    }
    return results
  }

  /** Install the given skill plans into the skills root. */
  async function installPlans(root, plans, repoWarnings, dryRun, signal) {
    if (dryRun) {
      return {
        ok: true,
        action: 'install-dry-run',
        message: `dry run: ${plans.length} skill(s) from ${plans[0]?.source.owner}/${plans[0]?.source.repo}@${plans[0]?.source.ref} would be installed (nothing written)`,
        skills: plans.map((plan) => ({
          name: plan.name,
          status: 'would-install',
          message: `commit ${plan.source.resolvedCommit.slice(0, 12)}`,
          path: join(root, plan.name),
          version: plan.source.resolvedCommit,
        })),
        warnings: [...repoWarnings, ...plans.flatMap((plan) => plan.warnings)],
        security: securitySummary(plans),
        dryRun: true,
      }
    }
    return serialized(async () => {
      const { data } = await readLock(root)
      const existing = new Map(await listSkillDirectories(root).then((dirs) => dirs.map((dir) => [dir.name, dir.path])))
      for (const plan of plans) {
        if (Object.hasOwn(data.skills, plan.name)) {
          throw new InstallerError(CODES.ALREADY_INSTALLED, `skill "${plan.name}" is already installed; use skill_update to change it`)
        }
        if (existing.has(plan.name)) {
          throw new InstallerError(CODES.IO_ERROR, `directory ${existing.get(plan.name)} already exists but is not tracked by the lock file; refusing to overwrite it`)
        }
      }
      const written = []
      try {
        for (const plan of plans) {
          signal?.throwIfAborted()
          const skillDir = join(root, plan.name)
          for (const file of plan.entries) {
            const target = resolve(skillDir, ...file.path.split('/'))
            if (!target.startsWith(skillDir + sep)) {
              throw new InstallerError(CODES.IO_ERROR, `refusing to write ${target}: it escapes the skill directory`)
            }
            await mkdir(dirname(target), { recursive: true })
            await writeFile(target, file.data)
            written.push(target)
          }
          const stamp = now()
          data.skills[plan.name] = {
            name: plan.name,
            source: plan.source,
            layout: plan.layout,
            installedAt: stamp,
            updatedAt: stamp,
            verification: {
              frontmatter: true,
              securityReviewedFiles: plan.review.reviewed,
              securitySkippedFiles: plan.review.skipped,
              licenseFilePresent: plan.licenseFilePresent,
              licenseSpdx: plan.licenseSpdx,
            },
            files: plan.entries.map((file) => ({ path: file.path, sha256: file.sha256, size: file.size })),
          }
        }
        await writeLock(root, data)
      } catch (error) {
        for (const target of written.reverse()) {
          try {
            await rm(target, { force: true })
          } catch {
            // Rollback is best-effort; the original error wins.
          }
        }
        if (error instanceof InstallerError) throw error
        throw new InstallerError(CODES.IO_ERROR, `install failed: ${error.message}`, { cause: error })
      }
      return {
        ok: true,
        action: 'install',
        message: `installed ${plans.length} skill(s) into ${root}`,
        skills: plans.map((plan) => ({
          name: plan.name,
          status: 'installed',
          message: `commit ${plan.source.resolvedCommit.slice(0, 12)} (${plan.entries.length} files)`,
          path: join(root, plan.name),
          version: plan.source.resolvedCommit,
        })),
        warnings: [...repoWarnings, ...plans.flatMap((plan) => plan.warnings)],
        security: securitySummary(plans),
        dryRun: false,
      }
    })
  }

  function securitySummary(plans) {
    return {
      reviewedFiles: plans.reduce((sum, plan) => sum + plan.review.reviewed, 0),
      skippedFiles: plans.reduce((sum, plan) => sum + plan.review.skipped, 0),
      blocked: false,
      findings: [],
    }
  }

  function recordForSource(plan) {
    return {
      name: plan.name,
      source: plan.source,
      layout: plan.layout,
      verification: {
        frontmatter: true,
        securityReviewedFiles: plan.review.reviewed,
        securitySkippedFiles: plan.review.skipped,
        licenseFilePresent: plan.licenseFilePresent,
        licenseSpdx: plan.licenseSpdx,
      },
      files: plan.entries.map((file) => ({ path: file.path, sha256: file.sha256, size: file.size })),
    }
  }

  async function deleteLockedFiles(root, name, record) {
    const kept = []
    for (const file of record.files) {
      const target = lockedFilePath(root, name, file.path)
      if (target === null) {
        kept.push(file.path)
        continue
      }
      try {
        await rm(target, { force: true })
      } catch (error) {
        throw new InstallerError(CODES.IO_ERROR, `cannot delete ${target}: ${error.message}`, { cause: error })
      }
    }
    // Prune now-empty directories bottom-up, never above the skill directory.
    const skillDir = resolve(root, name)
    const dirs = new Set([skillDir])
    for (const file of record.files) {
      let parent = dirname(lockedFilePath(root, name, file.path) ?? skillDir)
      while (parent.startsWith(skillDir + sep)) {
        dirs.add(parent)
        parent = dirname(parent)
      }
    }
    for (const dir of [...dirs].sort((a, b) => b.length - a.length)) {
      try {
        await rmdir(dir)
      } catch {
        // Not empty or gone: leave it.
      }
    }
    return kept
  }

  return {
    homeDir,
    skillsRoot,

    async install(args, signal) {
      const { repo, scope, dryRun } = checkInstallArgs(args)
      const spec = parseRepoSpec(repo)
      const { plans, repoWarnings } = await prepareRepository({ ...spec, signal })
      return installPlans(skillsRoot(scope), plans, repoWarnings, dryRun, signal)
    },

    async list(args) {
      const { scope } = checkSharedArgs(args)
      const root = skillsRoot(scope)
      const { data } = await readLock(root)
      const onDisk = new Map((await listSkillDirectories(root)).map((dir) => [dir.name, dir.path]))
      const skills = []
      const warnings = []
      for (const [name, record] of Object.entries(data.skills)) {
        const shape = checkRecordShape(record, name)
        if (!shape.ok) {
          skills.push({ name, status: 'corrupt-lock', message: shape.reason })
          continue
        }
        const verified = await verifySkillDirectory(root, name, record)
        const missing = verified.files.missing.length
        const modified = verified.files.modified.length
        if (!verified.exists) {
          skills.push({ name, status: 'missing', message: 'skill directory is gone', path: verified.dir, version: record.source.resolvedCommit })
        } else if (missing > 0 || modified > 0) {
          skills.push({
            name,
            status: 'modified',
            message: `${missing} missing file(s), ${modified} modified file(s) out of ${record.files.length}`,
            path: verified.dir,
            version: record.source.resolvedCommit,
          })
        } else {
          skills.push({
            name,
            status: 'ok',
            message: `${record.files.length} file(s) verified at commit ${record.source.resolvedCommit.slice(0, 12)}`,
            path: verified.dir,
            version: record.source.resolvedCommit,
          })
        }
      }
      for (const [name, path] of onDisk) {
        if (Object.hasOwn(data.skills, name)) continue
        skills.push({ name, status: 'untracked', message: 'on disk but not in the lock file', path })
        warnings.push(`"${name}" exists in ${root} but is not tracked by the lock file; skill_remove will not touch it`)
      }
      return {
        ok: true,
        action: 'list',
        message: `${skills.length} skill(s) in ${root}`,
        skills,
        warnings,
        security: { reviewedFiles: 0, skippedFiles: 0, blocked: false, findings: [] },
        dryRun: false,
      }
    },

    async update(args, signal) {
      const { skill, scope, dryRun } = checkUpdateArgs(args)
      const root = skillsRoot(scope)
      return serialized(async () => {
        const { data } = await readLock(root)
        const names = skill === 'all' ? Object.keys(data.skills) : [skill]
        const missing = names.filter((name) => !Object.hasOwn(data.skills, name))
        if (missing.length > 0) {
          throw new InstallerError(CODES.NOT_INSTALLED, `skill "${missing[0]}" is not in the lock file of ${root}; nothing to update`)
        }
        const results = []
        const warnings = []
        let reviewedFiles = 0
        let skippedFiles = 0
        for (const name of names) {
          const record = data.skills[name]
          const shape = checkRecordShape(record, name)
          if (!shape.ok) {
            results.push({ name, status: 'corrupt-lock', message: shape.reason })
            continue
          }
          signal?.throwIfAborted()
          const commit = await github.resolveCommit(record.source.owner, record.source.repo, record.source.ref ?? record.source.resolvedCommit, signal)
          if (commit === record.source.resolvedCommit) {
            results.push({ name, status: 'up-to-date', message: `already at commit ${commit.slice(0, 12)}`, version: commit })
            continue
          }
          const { plans, repoWarnings } = await prepareRepository({
            owner: record.source.owner,
            repo: record.source.repo,
            ref: record.source.ref ?? commit,
            specUrl: record.source.url,
            signal,
          })
          const plan = plans.find((candidate) => candidate.name === name)
          if (plan === undefined) {
            results.push({ name, status: 'removed-upstream', message: `repository no longer contains skill "${name}" at the new commit` })
            continue
          }
          warnings.push(...repoWarnings, ...plan.warnings)
          reviewedFiles += plan.review.reviewed
          skippedFiles += plan.review.skipped
          if (dryRun) {
            results.push({
              name,
              status: 'would-update',
              message: `commit ${record.source.resolvedCommit.slice(0, 12)} -> ${plan.source.resolvedCommit.slice(0, 12)}`,
              version: plan.source.resolvedCommit,
            })
            continue
          }
          signal?.throwIfAborted()
          const kept = await deleteLockedFiles(root, name, record)
          const skillDir = join(root, name)
          for (const file of plan.entries) {
            const target = resolve(skillDir, ...file.path.split('/'))
            if (!target.startsWith(skillDir + sep)) {
              throw new InstallerError(CODES.IO_ERROR, `refusing to write ${target}: it escapes the skill directory`)
            }
            await mkdir(dirname(target), { recursive: true })
            await writeFile(target, file.data)
          }
          const previous = data.skills[name]
          data.skills[name] = { ...recordForSource(plan), installedAt: previous.installedAt, updatedAt: now() }
          if (kept.length > 0) {
            warnings.push(`skill "${name}": ${kept.length} file path(s) in the old lock entry were not deleted`)
          }
          results.push({
            name,
            status: 'updated',
            message: `commit ${record.source.resolvedCommit.slice(0, 12)} -> ${plan.source.resolvedCommit.slice(0, 12)} (${plan.entries.length} files)`,
            path: skillDir,
            version: plan.source.resolvedCommit,
          })
        }
        if (!dryRun && results.some((entry) => entry.status === 'updated' || entry.status === 'corrupt-lock')) {
          await writeLock(root, data)
        }
        return {
          ok: true,
          action: dryRun ? 'update-dry-run' : 'update',
          message: dryRun ? 'dry run: no changes were written' : `updated skills in ${root}`,
          skills: results,
          warnings,
          security: { reviewedFiles, skippedFiles, blocked: false, findings: [] },
          dryRun,
        }
      })
    },

    async remove(args) {
      const { skill, scope } = checkRemoveArgs(args)
      const root = skillsRoot(scope)
      return serialized(async () => {
        const { data } = await readLock(root)
        const record = data.skills[skill]
        if (record === undefined) {
          throw new InstallerError(CODES.NOT_INSTALLED, `skill "${skill}" is not in the lock file of ${root}; refusing to delete anything`)
        }
        const shape = checkRecordShape(record, skill)
        if (!shape.ok) {
          throw new InstallerError(CODES.LOCK_ERROR, `lock entry for "${skill}" is corrupt (${shape.reason}); refusing to delete anything`)
        }
        const kept = await deleteLockedFiles(root, skill, record)
        delete data.skills[skill]
        await writeLock(root, data)
        const warnings = kept.length > 0
          ? [`${kept.length} file path(s) in the lock entry were not deleted (hostile paths skipped)`]
          : []
        const untracked = (await listSkillDirectories(root)).filter((dir) => dir.name === skill)
        if (untracked.length > 0) {
          warnings.push(`skill directory still contains untracked files at ${untracked[0].path}; they were kept`)
        }
        return {
          ok: true,
          action: 'remove',
          message: `removed skill "${skill}" from ${root} (only lock-listed files were deleted)`,
          skills: [{ name: skill, status: 'removed', message: `${record.files.length} lock-listed file(s) deleted`, path: join(root, skill), version: record.source.resolvedCommit }],
          warnings,
          security: { reviewedFiles: 0, skippedFiles: 0, blocked: false, findings: [] },
          dryRun: false,
        }
      })
    },
  }
}
