// Merges the per-platform manifest.json fragments from `tinyjs publish` into the one
// manifest the app's updater reads. Each fragment owns its block (mac at the top level
// plus "mac", "win", "linux"); Windows and Linux blocks need the version copied in.
// Usage: node merge-manifests.mjs <fragment.json>... > manifest.json
import { readFileSync } from 'node:fs'

const merge = (a, b) => {
  for (const [k, v] of Object.entries(b)) {
    a[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(a[k] ?? {}, v) : v
  }
  return a
}

const out = process.argv.slice(2).reduce((acc, f) => merge(acc, JSON.parse(readFileSync(f, 'utf8'))), {})
if (out.win) out.win.version = out.version
for (const block of Object.values(out.linux ?? {})) block.version = out.version
console.log(JSON.stringify(out, null, 2))
