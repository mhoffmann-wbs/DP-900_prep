// Runs every SQL artefact in the question bank (and the playground examples)
// against the Brightspoke seed database and prints what the database returns,
// so authors can copy real results into content. `npm test` checks the same
// artefacts. Run: npm run content:sql [-- <item-id> ...]
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PGlite } from '@electric-sql/pglite'
import { type Item, itemFileSchema } from '../src/content/schema.ts'
import { lastResultSet, runSql } from '../src/sql/run.ts'
import { type SqlArtefact, checkArtefact, itemArtefacts } from '../src/sql/verify.ts'

const root = join(import.meta.dirname, '../src')
const seed = ['schema.sql', 'data.sql'].map((f) => readFileSync(join(root, 'sql/seed', f), 'utf8')).join('\n')
const dir = join(root, 'content/questions')
const items: Item[] = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => itemFileSchema.parse(JSON.parse(readFileSync(join(dir, f), 'utf8'))))
const examples = JSON.parse(readFileSync(join(root, 'content/sql/examples.json'), 'utf8')) as { title: string; sql: string }[]

const only = process.argv.slice(2)
const artefacts: SqlArtefact[] = [
  ...itemArtefacts(items),
  ...examples.map((e) => ({ source: `example: ${e.title}`, query: e.sql, expect: {} })),
].filter((a) => only.length === 0 || only.some((id) => a.source.startsWith(id)))

const base = await PGlite.create()
await base.exec(seed)
const fresh = () => base.clone()

let failed = 0
for (const a of artefacts) {
  const problems = await checkArtefact(fresh, a)
  failed += problems.length ? 1 : 0
  console.log(`${problems.length ? '✗' : '✓'} ${a.source}`)
  for (const p of problems) console.log(`    ${p}`)
  // Show what the database returns, ready to paste into a check's `rows`.
  const db = await fresh()
  const outcome = await runSql(db, a.query)
  await db.close()
  const result = outcome.ok ? lastResultSet(outcome.results) : undefined
  if (result) console.log(`    columns ${JSON.stringify(result.columns)}\n    rows    ${JSON.stringify(result.rows.slice(0, 20))}${result.rows.length > 20 ? ` … (${result.rows.length} rows)` : ''}`)
}
await base.close()
console.log(`\n${artefacts.length - failed} / ${artefacts.length} SQL artefacts match the database`)
process.exit(failed ? 1 : 0)
