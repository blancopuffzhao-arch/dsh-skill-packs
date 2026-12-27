/**
 * Minimal, dependency-free tar.gz reader for GitHub codeload tarballs.
 *
 * Supports the ustar format GitHub emits: regular files, directories, GNU
 * long-name entries (type 'L') and PAX extended headers (type 'x', skipped).
 * Symlinks and hardlinks are rejected; every path is sanitized against
 * traversal. Extraction limits protect the host from hostile archives.
 * @module tools/tar
 */

import { gunzipSync } from 'node:zlib'
import {
  MAX_EXTRACTED_BYTES,
  MAX_FILES_PER_TARBALL,
  MAX_TARBALL_BYTES,
} from './constants.js'
import { CODES, InstallerError } from './errors.js'

const BLOCK = 512
const NAME_FIELD = 100
const MODE_FIELD = 8
const SIZE_FIELD = 12
const TYPE_FIELD = 1
const PREFIX_FIELD = 155

/**
 * Parse a (possibly GNU base-256) size field.
 * @param {Buffer} header 512-byte header block
 * @param {number} offset field offset
 * @param {number} length field length
 * @returns {number}
 */
function parseSize(header, offset, length) {
  const field = header.subarray(offset, offset + length)
  if ((field[0] & 0x80) !== 0) {
    // GNU base-256 encoding: high bit of the first byte is a marker.
    let value = field[0] & 0x7f
    for (let i = 1; i < field.length; i++) value = value * 256 + field[i]
    return value
  }
  const text = field.toString('utf8').replace(/\0[\s\S]*$/u, '').trim()
  if (text === '') return 0
  const value = Number.parseInt(text, 8)
  if (!Number.isFinite(value)) throw new Error(`invalid tar size field: ${JSON.stringify(text)}`)
  return value
}

function readName(header) {
  const name = header.subarray(0, NAME_FIELD).toString('utf8').replace(/\0.*$/u, '')
  const prefix = header.subarray(345, 345 + PREFIX_FIELD).toString('utf8').replace(/\0.*$/u, '')
  return prefix === '' ? name : `${prefix}/${name}`
}

/** Reject absolute, traversal, and drive-relative paths. */
function sanitizePath(raw, index) {
  const normalized = raw.replaceAll('\\', '/')
  if (normalized.startsWith('/') || /^[A-Za-z]:/u.test(normalized)) {
    throw new InstallerError(CODES.EXTRACT_FAILED, `tar entry #${index}: absolute path "${raw}" is not allowed`)
  }
  const segments = normalized.split('/').filter((part) => part !== '' && part !== '.')
  if (segments.includes('..')) {
    throw new InstallerError(CODES.EXTRACT_FAILED, `tar entry #${index}: path "${raw}" escapes the archive root`)
  }
  if (segments.length === 0 || segments.some((part) => part.includes('\0'))) {
    throw new InstallerError(CODES.EXTRACT_FAILED, `tar entry #${index}: invalid path "${raw}"`)
  }
  return segments.join('/')
}

/**
 * Parse a PAX extended-header payload for a "path=" record.
 * Record format: "<decimal-length> <key>=<value>\n" where the length counts
 * the whole record including itself and the trailing newline.
 * @param {Buffer} payload
 * @returns {string | undefined}
 */
function readPaxPath(payload) {
  let offset = 0
  while (offset < payload.length) {
    const space = payload.indexOf(0x20, offset)
    if (space === -1) return undefined
    const length = Number.parseInt(payload.subarray(offset, space).toString('utf8'), 10)
    if (!Number.isFinite(length) || length <= 0 || offset + length > payload.length) return undefined
    const record = payload.subarray(space + 1, offset + length - 1).toString('utf8')
    const separator = record.indexOf('=')
    if (separator > 0 && record.slice(0, separator) === 'path') {
      return record.slice(separator + 1)
    }
    offset += length
  }
  return undefined
}

/**
 * Extract a gzipped ustar archive into an in-memory file list.
 * @param {Buffer} tarball gzipped tar bytes
 * @returns {{ files: Array<{ path: string, data: Buffer }> }}
 */
export function extractTarGz(tarball) {
  if (!Buffer.isBuffer(tarball)) {
    throw new InstallerError(CODES.EXTRACT_FAILED, 'tarball payload is not a buffer')
  }
  if (tarball.length > MAX_TARBALL_BYTES) {
    throw new InstallerError(CODES.EXTRACT_FAILED, `tarball is ${tarball.length} bytes, over the ${MAX_TARBALL_BYTES}-byte limit`)
  }
  let archive
  try {
    archive = gunzipSync(tarball, { maxOutputLength: MAX_EXTRACTED_BYTES })
  } catch (error) {
    throw new InstallerError(CODES.EXTRACT_FAILED, `cannot gunzip tarball: ${error.message}`, { cause: error })
  }

  const files = []
  let totalBytes = 0
  let pendingLongName = undefined

  for (let offset = 0; offset + BLOCK <= archive.length;) {
    const header = archive.subarray(offset, offset + BLOCK)
    if (header.every((byte) => byte === 0)) break // end of archive (two zero blocks)
    const type = String.fromCharCode(header[156] ?? 0)
    const size = parseSize(header, 124, SIZE_FIELD)
    const rawName = readName(header)
    const dataStart = offset + BLOCK
    const dataEnd = dataStart + size
    const nextOffset = dataStart + Math.ceil(size / BLOCK) * BLOCK

    if (type === 'L') {
      // GNU long name: the entry payload holds the next entry's real name.
      if (size <= 0 || dataEnd > archive.length) {
        throw new InstallerError(CODES.EXTRACT_FAILED, 'truncated GNU long-name entry in tarball')
      }
      pendingLongName = archive.subarray(dataStart, dataEnd).toString('utf8').replace(/\0.*$/u, '')
      offset = nextOffset
      continue
    }
    if (type === 'x' || type === 'g') {
      // PAX/global extended header: keep a "path=" override from the payload,
      // then skip the entry; it must not become a file itself.
      if (dataEnd > archive.length) throw new InstallerError(CODES.EXTRACT_FAILED, 'truncated PAX header in tarball')
      if (type === 'x') {
        const paxPath = readPaxPath(archive.subarray(dataStart, dataEnd))
        if (paxPath !== undefined) pendingLongName = paxPath
      }
      offset = nextOffset
      continue
    }
    const name = pendingLongName ?? rawName
    pendingLongName = undefined

    if (type === '5' || name.endsWith('/')) {
      // Directory entries carry no content.
      offset = nextOffset
      continue
    }
    if (type === '2' || type === '1') {
      throw new InstallerError(CODES.EXTRACT_FAILED, `tar entry "${name}" is a ${type === '2' ? 'symbolic' : 'hard'} link; links are not allowed in skill archives`)
    }
    if (type !== '0' && type !== '' && type !== '\0') {
      // Unknown types (sockets, devices, ...) are skipped, not fatal.
      offset = nextOffset
      continue
    }
    if (dataEnd > archive.length) {
      throw new InstallerError(CODES.EXTRACT_FAILED, `tar entry "${name}" is truncated`)
    }
    const path = sanitizePath(name, files.length)
    totalBytes += size
    if (totalBytes > MAX_EXTRACTED_BYTES) {
      throw new InstallerError(CODES.EXTRACT_FAILED, `archive expands beyond the ${MAX_EXTRACTED_BYTES}-byte limit`)
    }
    if (files.length >= MAX_FILES_PER_TARBALL) {
      throw new InstallerError(CODES.EXTRACT_FAILED, `archive has more than ${MAX_FILES_PER_TARBALL} files`)
    }
    files.push({ path, data: Buffer.from(archive.subarray(dataStart, dataEnd)) })
    offset = nextOffset
  }
  return { files }
}

/**
 * GitHub tarballs wrap the repository in one top-level `<repo>-<sha>/`
 * directory. Strip that component when every entry shares it.
 * @param {Array<{ path: string, data: Buffer }>} files
 * @returns {Array<{ path: string, data: Buffer }>}
 */
export function stripCommonRoot(files) {
  if (files.length === 0) return files
  const firstSegment = files[0].path.split('/')[0]
  const shared = firstSegment !== undefined && files.every((file) => file.path.split('/')[0] === firstSegment)
  if (!shared) return files
  return files.map((file) => ({
    path: file.path.slice(firstSegment.length + 1),
    data: file.data,
  }))
}
