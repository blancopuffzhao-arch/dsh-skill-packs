#!/usr/bin/env node
/**
 * Zero-dependency test runner: `node test/run.js` executes every test module,
 * reports failures with stack traces, and exits non-zero on any failure.
 */

import { runTarTests } from './tar.test.js'
import { runArgsTests } from './args.test.js'
import { runInstallTests } from './install.test.js'
import { runSecurityTests } from './security.test.js'
import { runUpdateTests } from './update.test.js'
import { runRemoveTests } from './remove.test.js'
import { runListTests } from './list.test.js'

const suites = [
  ['tar extractor', runTarTests],
  ['argument validation', runArgsTests],
  ['install', runInstallTests],
  ['security review', runSecurityTests],
  ['update', runUpdateTests],
  ['remove', runRemoveTests],
  ['list', runListTests],
]

let failed = 0
for (const [label, run] of suites) {
  const started = Date.now()
  try {
    await run()
    console.log(`PASS ${label} (${Date.now() - started}ms)`)
  } catch (error) {
    failed += 1
    console.error(`FAIL ${label}`)
    console.error(error?.stack ?? error)
  }
}
console.log(failed === 0 ? '\nAll test suites passed.' : `\n${failed} suite(s) failed.`)
process.exitCode = failed === 0 ? 0 : 1
