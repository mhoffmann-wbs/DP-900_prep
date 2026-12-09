// Checks the German translation: overlays fit their English items, nothing protected
// was touched, no banned glossary word is used, and which files are stale or done.
// `npm test` runs the same checks and fails on errors. Run: npm run i18n:check
import { join } from 'node:path'
import { checkTranslation } from '../src/i18n/check.ts'

const { errors, warnings, coverage } = checkTranslation(join(import.meta.dirname, '../src/content'))

console.log('German coverage')
for (const c of coverage) {
  const stale = c.stale ? `, ${c.stale} stale` : ''
  console.log(`  ${c.area.padEnd(13)} ${String(c.translated).padStart(4)} of ${String(c.total).padEnd(4)}${stale}`)
}
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s)`)
  for (const w of warnings) console.log(`  ${w}`)
}
if (errors.length) {
  console.log(`\n${errors.length} error(s)`)
  for (const e of errors) console.log(`  ${e}`)
  process.exit(1)
}
console.log('\nNo errors.')
