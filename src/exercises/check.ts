// Grades a SQL exercise: runs the learner's SQL and the model solution on
// separate fresh copies of the seed database and compares what they return
// (query tasks) or what they leave behind (change tasks, via the check query).
// The expected result is computed every time, so it can never drift from the seed.
import type { PGliteInterface } from '@electric-sql/pglite'
import type { Exercise } from '../content/schema'
import { type Lang, formatNumber, translate } from '../i18n/lang'
import { type Cell, type StatementResult, lastResultSet, runSql, sameResult } from '../sql/run'

export type Problem =
  | { kind: 'empty' }
  | { kind: 'error' | 'afterError'; error: string }
  | { kind: 'noRows' }
  | { kind: 'columns'; change: boolean; actual: string[]; expected: string[] }
  | { kind: 'rowCount'; change: boolean; actual: number; expected: number }
  | { kind: 'missing'; row: string; extra?: string }
  | { kind: 'repeats' | 'order'; change: boolean }

/** A problem in plain words, in the given language. */
export function describeProblem(lang: Lang, p: Problem): string {
  const subject = 'change' in p ? translate(lang, p.change ? 'sql.check.subject.change' : 'sql.check.subject.query') : ''
  switch (p.kind) {
    case 'empty':
      return translate(lang, 'sql.check.empty')
    case 'error':
      return translate(lang, 'sql.check.error', { error: p.error })
    case 'afterError':
      return translate(lang, 'sql.check.afterError', { error: p.error })
    case 'noRows':
      return translate(lang, 'sql.check.noRows')
    case 'columns':
      return translate(lang, 'sql.check.columns', { subject, actual: p.actual.join(', '), expected: p.expected.join(', ') })
    case 'rowCount':
      return translate(lang, 'sql.check.rowCount', {
        subject,
        actual: translate(lang, p.actual === 1 ? 'sql.check.actualRows.one' : 'sql.check.actualRows.other', { n: formatNumber(lang, p.actual) }),
        expected: translate(lang, p.expected === 1 ? 'sql.check.expectedRows.one' : 'sql.check.expectedRows.other', { n: formatNumber(lang, p.expected) }),
      })
    case 'missing':
      return translate(lang, p.extra ? 'sql.check.missingExtra' : 'sql.check.missing', { row: p.row, extra: p.extra ?? '' })
    case 'repeats':
      return translate(lang, 'sql.check.repeats', { subject })
    case 'order':
      return translate(lang, 'sql.check.order', { subject })
  }
}

const fail = (messages: Problem[], rest: Omit<CheckReport, 'passed' | 'problems' | 'messages'>): CheckReport => ({
  passed: false,
  problems: messages.map((m) => describeProblem('en', m)),
  messages,
  ...rest,
})

export interface CheckReport {
  passed: boolean
  /** Why it didn't pass, in plain words (English); empty when it passed. */
  problems: string[]
  /** The same problems as data, so the page can show them in the learner's language (see describeProblem). */
  messages: Problem[]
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

  if (!sql.trim()) return fail([{ kind: 'empty' }], { expected })
  const mine = await outcomeOf(ex, sql, fresh)
  if (!mine.own.ok) return fail([{ kind: 'error', error: mine.own.error }], { expected })
  if (mine.after && !mine.after.ok) return fail([{ kind: 'afterError', error: mine.after.error }], { expected })
  const actual = mine.result
  if (!actual) return fail([{ kind: 'noRows' }], { expected })
  if (sameResult(actual, expected, ex.check.ordered)) return { passed: true, problems: [], messages: [], actual, expected }
  return fail(explain(ex, actual, expected), { actual, expected })
}

/** The first difference that explains the mismatch, most basic first. */
function explain(ex: Exercise, actual: StatementResult, expected: StatementResult): Problem[] {
  const change = ex.check.kind !== 'query'
  if (key(actual.columns) !== key(expected.columns)) return [{ kind: 'columns', change, actual: actual.columns, expected: expected.columns }]
  if (actual.rows.length !== expected.rows.length) return [{ kind: 'rowCount', change, actual: actual.rows.length, expected: expected.rows.length }]
  const have = new Set(actual.rows.map(key))
  const missing = expected.rows.find((r) => !have.has(key(r)))
  if (missing) {
    const want = new Set(expected.rows.map(key))
    const extra = actual.rows.find((r) => !want.has(key(r)))
    return [{ kind: 'missing', row: rowText(missing), extra: extra ? rowText(extra) : undefined }]
  }
  if (!sameResult(actual, expected, false)) return [{ kind: 'repeats', change }]
  return [{ kind: 'order', change }]
}
