// Runs SQL against a PGlite database and compares results. Pure functions over
// a database handle, so the browser, the tests and the content scripts share
// them. Values keep Postgres's own text form (as psql prints them), so expected
// results in content are plain strings and never drift through JS conversions.
import type { PGliteInterface } from '@electric-sql/pglite'

export type Cell = string | null

export interface StatementResult {
  /** Column names; empty for statements that return no rows (DDL, INSERT…). */
  columns: string[]
  rows: Cell[][]
  /** Rows changed by INSERT, UPDATE or DELETE. */
  affected?: number
}

export type SqlOutcome = { ok: true; results: StatementResult[] } | { ok: false; error: string }

const asText = (value: string) => value

// Common type OIDs: booleans, integers, floats, numeric, text, dates and times, intervals, JSON.
const TEXT_TYPES = [16, 20, 21, 23, 25, 26, 114, 700, 701, 1042, 1043, 1082, 1083, 1114, 1184, 1186, 1700, 2950, 3802]
export const TEXT_PARSERS = Object.fromEntries(TEXT_TYPES.map((oid) => [oid, asText]))

const toCell = (v: unknown): Cell => (v === null || v === undefined ? null : typeof v === 'string' ? v : JSON.stringify(v))

/** Runs one or more statements. Postgres runs them as one implicit transaction, so an error undoes them all. */
export async function runSql(db: PGliteInterface, sql: string): Promise<SqlOutcome> {
  try {
    const results = await db.exec(sql, { rowMode: 'array', parsers: TEXT_PARSERS })
    // PGlite reports affectedRows as a running total over the batch, so each statement's own count is the difference.
    let total = 0
    return {
      ok: true,
      results: results.map((r) => {
        const columns = r.fields.map((f) => f.name)
        const rows = (r.rows as unknown[][]).map((row) => row.map(toCell))
        const affected = Math.max(0, (r.affectedRows ?? total) - total)
        total = Math.max(total, r.affectedRows ?? total)
        return columns.length ? { columns, rows } : { columns, rows, affected }
      }),
    }
  } catch (e) {
    return { ok: false, error: (e as Error).message }
  }
}

/** The last statement that returned rows, which is what a query's "result" means. */
export const lastResultSet = (results: readonly StatementResult[]) => results.findLast((r) => r.columns.length > 0)

const rowKey = (row: readonly Cell[]) => JSON.stringify(row)

/** Same rows; in the same order only when `ordered`. Column names are compared when `columns` is given. */
export function sameResult(actual: StatementResult, expected: { columns?: string[]; rows: Cell[][] }, ordered: boolean): boolean {
  if (expected.columns && rowKey(actual.columns) !== rowKey(expected.columns)) return false
  if (actual.rows.length !== expected.rows.length) return false
  const a = actual.rows.map(rowKey)
  const b = expected.rows.map(rowKey)
  if (!ordered) {
    a.sort()
    b.sort()
  }
  return a.every((k, i) => k === b[i])
}
