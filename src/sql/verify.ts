// Collects every piece of SQL the bank states a result for and checks it
// against a fresh copy of the seed database (PLAN.md §5: never trust a
// hand-written result). Used by sql.test.ts and `npm run content:sql`, which runs
// in plain Node, so imports here carry their .ts extensions.
import type { PGliteInterface } from '@electric-sql/pglite'
import { type CasePart, type Item, completedTemplate } from '../content/schema.ts'
import { lastResultSet, runSql, sameResult } from './run.ts'

export interface SqlArtefact {
  /** Where it comes from, e.g. "2.1-001" or "4.1-001 part 2". */
  source: string
  query: string
  expect: { columns?: string[]; rows?: (string | null)[][]; ordered?: boolean; error?: string }
}

const isCode = (q: Item | CasePart): q is Extract<CasePart, { kind: 'dropdown' }> => q.kind === 'dropdown' && !!q.code && !q.tsql

export function itemArtefacts(items: readonly Item[]): SqlArtefact[] {
  return items.flatMap((item): SqlArtefact[] => {
    if (item.kind === 'case')
      return item.parts.flatMap((p, i) => (isCode(p) ? [{ source: `${item.id} part ${i + 1}`, query: completedTemplate(p), expect: {} }] : []))
    const query = item.sql?.query ?? (isCode(item) ? completedTemplate(item) : undefined)
    if (!query) return []
    const { query: _, ...expect } = item.sql ?? {}
    return [{ source: item.id, query, expect }]
  })
}

/** Problems with one artefact; empty when the database agrees with what the content states. */
export async function checkArtefact(fresh: () => Promise<PGliteInterface>, a: SqlArtefact): Promise<string[]> {
  const db = await fresh()
  try {
    const outcome = await runSql(db, a.query)
    if (a.expect.error) {
      if (outcome.ok) return [`${a.source}: expected an error containing "${a.expect.error}", but the query ran`]
      return outcome.error.includes(a.expect.error) ? [] : [`${a.source}: expected an error containing "${a.expect.error}", got "${outcome.error}"`]
    }
    if (!outcome.ok) return [`${a.source}: ${outcome.error}`]
    if (!a.expect.rows) return []
    const result = lastResultSet(outcome.results)
    if (!result) return [`${a.source}: expected rows, but no statement returned any`]
    if (sameResult(result, { columns: a.expect.columns, rows: a.expect.rows }, !!a.expect.ordered)) return []
    return [`${a.source}: result differs.\n  expected ${JSON.stringify(a.expect.rows)}\n  actual   ${JSON.stringify(result.rows)}`]
  } finally {
    await db.close()
  }
}
