// Checks a German overlay work file against its English content file, with the same
// rules as i18n:check, before it is merged into src/content/<area>/de/.
// Run: node scripts/i18n/check-overlay.ts <english.json> <overlay.json>
// Every item of the English file that the overlay file names must be clean; with
// --all, every English item must be present too.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { overlayChecker, type GlossaryTerm } from '../../src/i18n/check.ts'
import type { Overlay } from '../../src/i18n/overlay.ts'

const [englishPath, overlayPath, flag] = process.argv.slice(2)
if (!englishPath || !overlayPath) {
  console.error('usage: node scripts/i18n/check-overlay.ts <english.json> <overlay.json> [--all]')
  process.exit(2)
}
const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'))
const glossary = read(join(import.meta.dirname, '../../src/content/i18n/de/glossary.json')) as GlossaryTerm[]
const english = new Map(([read(englishPath)].flat() as { id: string }[]).map((i) => [i.id, i]))
const overlays = [read(overlayPath)].flat() as Overlay[]

const { errors, warnings, checkOverlay } = overlayChecker(glossary)
const counts = { translated: 0, stale: 0, bad: 0 }
for (const overlay of overlays) counts[checkOverlay(overlay.id, english.get(overlay.id), overlay)]++
if (flag === '--all') {
  const named = new Set(overlays.map((o) => o.id))
  for (const id of english.keys()) if (!named.has(id)) errors.push(`${id}: missing from the overlay file`)
}
for (const w of warnings) console.log(`warning: ${w}`)
for (const e of errors) console.log(`error: ${e}`)
console.log(`${counts.translated} clean, ${counts.stale} stale, ${counts.bad} with errors; ${errors.length} error(s), ${warnings.length} warning(s)`)
process.exit(errors.length ? 1 : 0)
