/**
 * Test helpers: temporary directories, a minimal tar.gz builder, and a fake
 * GitHub (API + codeload) that serves fixtures through the injectable fetch.
 * @module test/helpers
 */

import { gzipSync } from 'node:zlib'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export async function makeTempDir() {
  return mkdtemp(join(tmpdir(), 'skill-installer-test-'))
}

export async function cleanTempDir(dir) {
  await rm(dir, { recursive: true, force: true })
}

function oct(value, length) {
  return value.toString(8).padStart(length - 1, '0').concat('\0').slice(0, length)
}

/**
 * Build one 512-byte tar header block.
 * @param {string} name entry path (posix, must be short for the 100-byte name field)
 * @param {number} size payload size
 * @param {string} type typeflag ('0' file, '5' dir, '2' symlink)
 */
function tarHeader(name, size, type = '0') {
  let prefix = ''
  let base = name
  if (name.length > 100) {
    const cut = name.lastIndexOf('/', 100)
    if (cut > 0) {
      prefix = name.slice(0, cut)
      base = name.slice(cut + 1)
    }
  }
  const header = Buffer.alloc(512)
  header.write(base, 0, 100, 'latin1')
  header.write('0000644\0', 100, 8, 'latin1') // mode
  header.write('0000000\0', 108, 8, 'latin1') // uid
  header.write('0000000\0', 116, 8, 'latin1') // gid
  header.write(oct(size, 12), 124, 12, 'latin1')
  header.write('00000000000\0', 136, 12, 'latin1') // mtime
  header.write('        ', 148, 8, 'latin1') // checksum placeholder
  header.write(type, 156, 1, 'latin1')
  header.write('', 157, 100, 'latin1') // linkname
  header.write('ustar\0', 257, 6, 'latin1')
  header.write('00', 263, 2, 'latin1')
  header.write('root', 265, 32, 'latin1')
  header.write('root', 297, 32, 'latin1')
  header.write(prefix, 345, 155, 'latin1')
  let checksum = 0
  for (const byte of header) checksum += byte
  header.write(`${checksum.toString(8).padStart(6, '0')}\0 `, 148, 8, 'latin1')
  return header
}

function roundUp(value, block = 512) {
  return Math.ceil(value / block) * block
}

/**
 * Build a gzipped tar archive from an in-memory file list.
 * @param {Array<{ path: string, data?: string | Buffer, type?: '0' | '5' | '2', link?: string }>} entries
 * @returns {Buffer}
 */
export function makeTarGz(entries) {
  const chunks = []
  const encoder = (value) => (Buffer.isBuffer(value) ? value : Buffer.from(String(value ?? '')))
  for (const entry of entries) {
    if (entry.type === '5') {
      chunks.push(tarHeader(`${entry.path}/`, 0, '5'))
      continue
    }
    const data = encoder(entry.data)
    chunks.push(tarHeader(entry.path, data.length, entry.type ?? '0'))
    chunks.push(data)
    if (data.length % 512 !== 0) chunks.push(Buffer.alloc(roundUp(data.length) - data.length))
  }
  chunks.push(Buffer.alloc(1024)) // two zero blocks end the archive
  return gzipSync(Buffer.concat(chunks))
}

/**
 * A fake GitHub serving repo metadata, commit resolution, and tarballs.
 * Routes match the exact URLs the real client builds, so tests exercise the
 * client's request shaping too.
 */
export class FakeGitHub {
  constructor(apiBase = 'https://api.test', tarballBase = 'https://codeload.test') {
    this.apiBase = apiBase
    this.tarballBase = tarballBase
    this.requests = []
    this.repos = new Map()
    this.commits = new Map()
    this.tarballs = new Map()
  }

  /** @param {string} owner @param {string} repo */
  setRepo(owner, repo, { defaultBranch = 'main', license = null } = {}) {
    this.repos.set(`${owner}/${repo}`, { defaultBranch, license })
  }

  setCommit(owner, repo, ref, sha) {
    this.commits.set(`${owner}/${repo}@${ref}`, sha)
  }

  setTarball(owner, repo, ref, buffer) {
    this.tarballs.set(`${owner}/${repo}@${ref}`, buffer)
  }

  fetch = async (input) => {
    const url = new URL(String(input))
    this.requests.push(url.toString())
    const json = (body, status = 200) => new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    })
    const notFound = () => new Response(JSON.stringify({ message: 'Not Found' }), { status: 404 })
    const { pathname } = url
    if (url.origin === new URL(this.apiBase).origin) {
      const repoMatch = /^\/repos\/([^/]+)\/([^/]+)$/u.exec(pathname)
      if (repoMatch !== null) {
        const [, owner, repo] = repoMatch
        const info = this.repos.get(`${owner}/${repo}`)
        if (info === undefined) return notFound()
        return json({
          default_branch: info.defaultBranch,
          description: 'fixture',
          license: info.license === null ? null : { spdx_id: info.license },
        })
      }
      const commitMatch = /^\/repos\/([^/]+)\/([^/]+)\/commits\/([^/]+)$/u.exec(pathname)
      if (commitMatch !== null) {
        const [, owner, repo, ref] = commitMatch
        const sha = this.commits.get(`${owner}/${repo}@${decodeURIComponent(ref)}`)
        if (sha === undefined) return notFound()
        return json({ sha })
      }
    }
    if (url.origin === new URL(this.tarballBase).origin) {
      const tarballMatch = /^\/([^/]+)\/([^/]+)\/tar\.gz\/([^/]+)$/u.exec(pathname)
      if (tarballMatch !== null) {
        const [, owner, repo, ref] = tarballMatch
        const buffer = this.tarballs.get(`${owner}/${repo}@${decodeURIComponent(ref)}`)
        if (buffer === undefined) return notFound()
        return new Response(buffer, { status: 200, headers: { 'content-type': 'application/gzip' } })
      }
    }
    return new Response('unrouted', { status: 500 })
  }
}

/** Minimal fixture SKILL.md text with valid frontmatter. */
export function skillMd({ name = 'demo-skill', description = 'A demo skill.', body = 'Do the demo thing.', extra = '' } = {}) {
  const lines = ['---', `name: ${name}`, `description: "${description.replaceAll('"', '\\"')}"`, extra, '---', '', body].filter((line) => line !== '')
  return lines.join('\n')
}

export const SHA1 = 'a'.repeat(40)
export const SHA2 = 'b'.repeat(40)
