// OLTP vs. OLAP: the app's small transactional reads and writes beside a
// manager's analytical questions, each answered on the operational tables
// and on the star schema. All SQL runs live in PGlite (from Sim.tsx), and
// model.test.ts runs it against the seed database. Timings are left out on
// purpose: on 60 rides every query is instant.
import { z } from 'zod'
import type { StatementResult } from '../../sql/run'

const nonEmpty = z.string().trim().min(1)
const slug = z.string().regex(/^[a-z][a-z0-9-]*$/)

export const paramsSchema = z.object({
  /** Transactional work: each touches a row or two. */
  operations: z.array(z.object({ id: slug, label: nonEmpty, crud: z.enum(['Create', 'Read', 'Update', 'Delete']), sql: nonEmpty, note: nonEmpty })).min(2),
  /** Analytical questions, each written for both designs; the two must return the same answer. */
  questions: z
    .array(z.object({ id: slug, label: nonEmpty, oltp: z.object({ sql: nonEmpty, note: nonEmpty }), star: z.object({ sql: nonEmpty, note: nonEmpty }) }))
    .min(2),
  /** Counts the rides every analytical question reads. */
  scopeSql: nonEmpty,
})

export type OltpOlapParams = z.infer<typeof paramsSchema>

/** Tables a statement reads or writes, in order of first mention. `extract(… FROM …)` names no table. */
export function tablesIn(sql: string): string[] {
  const names = [...sql.replace(/\bextract\s*\([^)]*\)/gi, '').matchAll(/\b(?:FROM|JOIN|INTO|UPDATE)\s+([a-z_][a-z0-9_]*)/gi)].map((m) => m[1]!.toLowerCase())
  return [...new Set(names)]
}

/**
 * What a run did: rows returned by the last query, and rows changed by INSERT,
 * UPDATE or DELETE, added up over the batch.
 */
export function workDone(results: readonly StatementResult[]) {
  const last = results.findLast((r) => r.columns.length > 0)
  return { returned: last?.rows.length ?? 0, changed: results.reduce((n, r) => n + (r.affected ?? 0), 0) }
}
