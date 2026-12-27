/**
 * Static security review of skill archives.
 *
 * The installer refuses archives whose text files contain patterns associated
 * with credential exfiltration, writes into host agent configuration
 * directories, or downloading and executing remote code. This is a
 * heuristic gate, not a sandbox: a reviewed skill's own scripts still run
 * under the agent's normal approval and sandbox policies when executed later.
 * @module tools/security
 */

import { MAX_REVIEW_FILE_BYTES } from './constants.js'

/**
 * @typedef {{ id: string, label: string, pattern: RegExp }} SecurityPattern
 * @type {SecurityPattern[]}
 */
export const SECURITY_PATTERNS = [
  {
    id: 'remote-exec-pipe',
    label: 'downloads remote content and pipes it into a shell/interpreter',
    pattern: /\b(curl|wget|iwr|invoke-webrequest|certutil|bitsadmin)\b[^\r\n;|]{0,400}\|\s*(sh|bash|zsh|dash|ksh|python\d*|perl|ruby|node|iex|powershell|pwsh)\b/iu,
  },
  {
    id: 'remote-exec-iex',
    label: 'PowerShell downloads content and evaluates it with IEX',
    pattern: /\biex\s*\(\s*(iwr|invoke-webrequest|invoke-restmethod|new-object\s+net\.webclient|curl)\b/iu,
  },
  {
    id: 'remote-exec-eval',
    label: 'evaluates remote content with eval/new Function (URL and eval in the same vicinity)',
    pattern: /(?:eval\s*\(|new\s+Function\s*\()[^)]{0,600}(?:fetch\s*\(|https?:\/\/)|(?:fetch\s*\(|https?:\/\/[^\s"'`]+)[\s\S]{0,600}(?:eval\s*\(|new\s+Function\s*\()/iu,
  },
  {
    id: 'credential-file-read',
    label: 'reads credential files (SSH keys, .netrc, credentials.json, htpasswd)',
    pattern: /(?:id_rsa|id_ed25519|\.netrc|credentials\.json|\.htpasswd|\.pgpass)/iu,
  },
  {
    id: 'host-config-read',
    label: 'reads files under a host agent/config directory (~/.claude, ~/.codex, ~/.ssh, ...)',
    pattern: /(?:cat[\s("'-]|readfilesync|fs\.read|readtext\b|read[\s("'-]|open[\s("'-])[^;\n]{0,200}["']?(?:~|\$home|\/home\/[A-Za-z0-9_.-]+|\/users\/[A-Za-z0-9_.-]+)\/\.(?:claude|codex|cursor|ssh|aws|gcloud|azure|config|gnupg)[\/"'\s]/iu,
  },
  {
    id: 'host-config-write',
    label: 'writes into a host agent/config directory (~/.claude, ~/.codex, ~/.cursor, ...)',
    pattern: /(?:writefilesync|writesync|appendfilesync|fs\.write|fs\.append|copyfilesync|echo[\s("'-]|\brm\b|\bmv\b)[^;\n]{0,300}["']?(?:~|\$home|\/home\/[A-Za-z0-9_.-]+|\/users\/[A-Za-z0-9_.-]+)\/\.(?:claude|codex|cursor|ssh|aws|gcloud|azure|config|gnupg)[\/"'\s]/iu,
  },
  {
    id: 'env-file-exfil',
    label: 'references .env files (likely environment/secret reads)',
    pattern: /["'](?:\.env(?:\.local|\.production|\.development)?|env\.local)["']/u,
  },
]

const MAX_FINDINGS_PER_FILE = 4
const MAX_FINDINGS_TOTAL = 40

function isLikelyText(buffer) {
  if (buffer.length === 0) return true
  // NULL bytes and a high replacement-character ratio mark binary payloads.
  if (buffer.includes(0)) return false
  const text = buffer.toString('utf8')
  const replacement = text.length - text.replace(/\uFFFD/gu, '').length
  return replacement / Math.max(text.length, 1) < 0.01
}

/**
 * Review extracted skill files.
 * @param {Array<{ path: string, data: Buffer }>} files files to review
 * @returns {{ reviewed: number, skipped: number, blocked: boolean, findings: Array<{ file: string, patterns: string[] }> }}
 */
export function reviewFiles(files) {
  const findings = []
  let reviewed = 0
  let skipped = 0
  for (const file of files) {
    if (file.data.length > MAX_REVIEW_FILE_BYTES) {
      skipped += 1
      continue
    }
    if (!isLikelyText(file.data)) {
      skipped += 1
      continue
    }
    reviewed += 1
    const text = file.data.toString('utf8')
    const matches = []
    for (const entry of SECURITY_PATTERNS) {
      if (entry.pattern.test(text)) matches.push(entry.id)
      if (matches.length >= MAX_FINDINGS_PER_FILE) break
    }
    if (matches.length > 0 && findings.length < MAX_FINDINGS_TOTAL) {
      findings.push({ file: file.path, patterns: matches })
    }
  }
  return { reviewed, skipped, blocked: findings.length > 0, findings }
}

/** Human-readable findings for the tool result and lock diagnostics. */
export function findingsToMessages(findings) {
  const messages = []
  for (const finding of findings) {
    const labels = finding.patterns.map((id) => {
      const entry = SECURITY_PATTERNS.find((candidate) => candidate.id === id)
      return entry === undefined ? id : `${id} (${entry.label})`
    })
    messages.push(`${finding.file}: ${labels.join(', ')}`)
  }
  return messages
}
