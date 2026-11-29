// Grades a SQL exercise: runs the learner's SQL and the model solution on
// separate fresh copies of the seed database and compares what they return
// (query tasks) or what they leave behind (change tasks, via the check query).
// The expected result is computed every time, so it can never drift from the seed.
import type { PGliteInterface } from '@electric-sql/pglite'
import type { Exercise } from '../content/schema'
import { type Cell, type StatementResult, lastResultSet, runSql, sameResult } from '../sql/run'

export interface CheckReport {
  passed: boolean
  /** Why it didn't pass, in plain words; empty when it passed. */
  problems: string[]
  /** The learner's result, or for a change task the check query's result after the learner's SQL. */
  actual?: StatementResult
  /** The same for the model solution; shown when the check fails. */
  expected?: StatementResult
}

const rowText = (row: readonly Cell[]) => `(${row.map((c) => (c === null ? 'NULL' : c)).join(', ')})`
const key = (row: readonly Cell[]) => JSON.stringify(row)

/** Runs `sql` on a fresh copy; for a change task, the check query then reports what it left behind. */
async function outcomeOf(ex: Exercise, sql: string, fresh: () => Promise<PGliteInterface>) {
  const db = await fresh()
  try {
    const own = await runSql(db, sql)
    if (!own.ok || ex.check.kind === 'query') return { own, result: own.ok ? lastResultSet(own.results) : undefined }
    const after = await runSql(db, ex.check.query)
    return { own, after, result: after.ok ? lastResultSet(after.results) : undefined }
  } finally {
    await db.close()
  }
}

export async function checkExercise(ex: Exercise, sql: string, fresh: () => Promise<PGliteInterface>): Promise<CheckReport> {
  const expected = (await outcomeOf(ex, ex.solution, fresh)).result
  if (!expected) throw new Error(`${ex.id}: the model solution returns no result`)

  if (!sql.trim()) return { passed: false, problems: ['There is no SQL to check yet.'], expected }
  const mine = await outcomeOf(ex, sql, fresh)
  if (!mine.own.ok) return { passed: false, problems: [`Your SQL stopped with an error: ${mine.own.error}`], expected }
  if (mine.after && !mine.after.ok)
    return { passed: false, problems: [`Your SQL ran, but then the check query failed: ${mine.after.error}`], expected }
  const actual = mine.result
  if (!actual) return { passed: false, problems: ['Your SQL ran but returned no rows to compare. Finish with a SELECT.'], expected }
  if (sameResult(actual, expected, ex.check.ordered)) return { passed: true, problems: [], actual, expected }
  return { passed: false, problems: explain(ex, actual, expected), actual, expected }
}

/** The first difference that explains the mismatch, most basic first. */
function explain(ex: Exercise, actual: StatementResult, expected: StatementResult): string[] {
  const subject = ex.check.kind === 'query' ? 'Your result' : 'After your SQL, the check query'
  if (key(actual.columns) !== key(expected.columns))
    return [`${subject} has the columns ${actual.columns.join(', ')}, but the task asks for ${expected.columns.join(', ')}.`]
  if (actual.rows.length !== expected.rows.length)
    return [`${subject} has ${actual.rows.length} row${actual.rows.length === 1 ? '' : 's'}, but ${expected.rows.length === 1 ? '1 is' : `${expected.rows.length} are`} expected.`]
  const have = new Set(actual.rows.map(key))
  const missing = expected.rows.find((r) => !have.has(key(r)))
  if (missing) {
    const want = new Set(expected.rows.map(key))
    const extra = actual.rows.find((r) => !want.has(key(r)))
    return [`The row ${rowText(missing)} is missing${extra ? `, and ${rowText(extra)} shouldn't be there` : ''}.`]
  }
  if (!sameResult(actual, expected, false)) return [`${subject} repeats some rows a different number of times than expected. Check DISTINCT and GROUP BY.`]
  return [`${subject} has the right rows, but in a different order. Check the ORDER BY.`]
}
