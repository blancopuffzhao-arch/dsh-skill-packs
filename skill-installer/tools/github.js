/**
 * GitHub API + codeload client. Built on the Node built-in `fetch` so the
 * bundle needs no third-party dependencies. The fetch implementation and
 * endpoint bases are injectable, which the unit tests use to serve fixtures.
 * @module tools/github
 */

import {
  GITHUB_API_BASE,
  GITHUB_TARBALL_BASE,
  HTTP_TIMEOUT_MS,
} from './constants.js'
import { CODES, InstallerError } from './errors.js'

const USER_AGENT = 'dsh-plugin-skill-installer'

/** @returns {AbortSignal} a signal that aborts after `timeoutMs`, fused with `signal`. */
function withTimeout(signal, timeoutMs) {
  const timer = AbortSignal.timeout(timeoutMs)
  return signal === undefined ? timer : AbortSignal.any([signal, timer])
}

/**
 * @param {object} options
 * @param {typeof fetch} [options.fetchImpl] injectable fetch (tests)
 * @param {string} [options.apiBase] GitHub REST API base URL
 * @param {string} [options.tarballBase] codeload-style tarball base URL
 * @param {number} [options.timeoutMs] per-request timeout
 */
export function createGitHub(options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch
  const apiBase = options.apiBase ?? GITHUB_API_BASE
  const tarballBase = options.tarballBase ?? GITHUB_TARBALL_BASE
  const timeoutMs = options.timeoutMs ?? HTTP_TIMEOUT_MS

  async function requestJson(path, signal, allowMissing) {
    const response = await request(path, { accept: 'application/vnd.github+json' }, signal, allowMissing)
    const text = await response.text()
    if (text === '') return {}
    try {
      return JSON.parse(text)
    } catch (error) {
      throw new InstallerError(CODES.DOWNLOAD_FAILED, `GitHub returned invalid JSON for ${path}`, { cause: error })
    }
  }

  /**
   * @param {string} path absolute path on apiBase
   * @param {Record<string, string>} headers
   * @param {AbortSignal | undefined} signal
   * @param {boolean} allowMissing return the response instead of throwing for 404
   */
  async function request(path, headers, signal, allowMissing) {
    let response
    try {
      response = await fetchImpl(`${apiBase}${path}`, {
        headers: {
          'user-agent': USER_AGENT,
          accept: 'application/vnd.github+json',
          ...headers,
        },
        redirect: 'follow',
        signal: withTimeout(signal, timeoutMs),
      })
    } catch (error) {
      if (error?.name === 'AbortError') throw error
      throw new InstallerError(CODES.DOWNLOAD_FAILED, `network error while contacting GitHub: ${error.message}`, { cause: error })
    }
    if (response.status === 404 && allowMissing === true) return response
    if (response.status === 404) {
      throw new InstallerError(CODES.REPO_NOT_FOUND, `GitHub reports 404 for ${path}: repository or reference does not exist (or is private)`)
    }
    if (response.status === 403 || response.status === 429) {
      throw new InstallerError(CODES.DOWNLOAD_FAILED, `GitHub rate-limited or blocked the request (HTTP ${response.status}) for ${path}`)
    }
    if (!response.ok) {
      throw new InstallerError(CODES.DOWNLOAD_FAILED, `GitHub request failed (HTTP ${response.status}) for ${path}`)
    }
    return response
  }

  return {
    apiBase,
    tarballBase,

    /**
     * Fetch repository metadata: default branch, description, license.
     * @returns {{ defaultBranch: string, description: string | null, license: string | null }}
     */
    async repoInfo(owner, repo, signal) {
      const data = await requestJson(`/repos/${owner}/${repo}`, signal, false)
      if (typeof data.default_branch !== 'string' || data.default_branch === '') {
        throw new InstallerError(CODES.DOWNLOAD_FAILED, `GitHub metadata for ${owner}/${repo} is missing default_branch`)
      }
      return {
        defaultBranch: data.default_branch,
        description: typeof data.description === 'string' ? data.description : null,
        license: data.license?.spdx_id ?? null,
      }
    },

    /**
     * Resolve a tag or branch name to the commit SHA it points at.
     * @returns {string} 40-character commit SHA
     */
    async resolveCommit(owner, repo, ref, signal) {
      const data = await requestJson(`/repos/${owner}/${repo}/commits/${encodeURIComponent(ref)}`, signal, false)
      if (typeof data.sha !== 'string' || !/^[0-9a-f]{40}$/u.test(data.sha)) {
        throw new InstallerError(CODES.REF_NOT_FOUND, `cannot resolve "${ref}" on ${owner}/${repo} to a commit`)
      }
      return data.sha
    },

    /** @returns {Buffer} gzipped repository tarball */
    async downloadTarball(owner, repo, ref, signal) {
      const url = `${tarballBase}/${owner}/${repo}/tar.gz/${encodeURIComponent(ref)}`
      let response
      try {
        response = await fetchImpl(url, {
          headers: { 'user-agent': USER_AGENT, accept: 'application/gzip' },
          redirect: 'follow',
          signal: withTimeout(signal, timeoutMs),
        })
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        throw new InstallerError(CODES.DOWNLOAD_FAILED, `network error while downloading tarball: ${error.message}`, { cause: error })
      }
      if (response.status === 404) {
        throw new InstallerError(CODES.REF_NOT_FOUND, `no tarball for ${owner}/${repo}@${ref} (HTTP 404)`)
      }
      if (!response.ok) {
        throw new InstallerError(CODES.DOWNLOAD_FAILED, `tarball download failed (HTTP ${response.status}) for ${owner}/${repo}@${ref}`)
      }
      const contentLength = response.headers.get('content-length')
      if (contentLength !== null && Number.parseInt(contentLength, 10) > 64 * 1024 * 1024) {
        throw new InstallerError(CODES.DOWNLOAD_FAILED, `tarball for ${owner}/${repo}@${ref} exceeds the 64 MiB limit`)
      }
      try {
        return Buffer.from(await response.arrayBuffer())
      } catch (error) {
        throw new InstallerError(CODES.DOWNLOAD_FAILED, `failed to read tarball body: ${error.message}`, { cause: error })
      }
    },
  }
}
