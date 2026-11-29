import { useState } from 'react'
import { freshDatabase } from '../../sql/engine'
import { type SqlOutcome, type StatementResult, lastResultSet, runSql, sameResult } from '../../sql/run'
import { ResultTable, SqlResults } from '../../sql/SqlViews'
import { Choice, Panel } from '../ui'
import { type OltpOlapParams, tablesIn, workDone } from './model'

/** Runs SQL on its own fresh copy, so nothing one run changes is seen by another. */
async function runFresh(sql: string): Promise<SqlOutcome> {
  try {
    const db = await freshDatabase()
    try {
      return await runSql(db, sql)
    } finally {
      await db.close()
    }
  } catch (e) {
    return { ok: false, error: `The database couldn't start: ${(e as Error).message}` }
  }
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export default function OltpOlapSim({ params }: { params: OltpOlapParams }) {
  return (
    <div className="space-y-6">
      <Operations params={params} />
      <Questions params={params} />
      <p className="text-xs text-slate-500">
        No stopwatch here on purpose: with 60 rides every query finishes in an instant. What differs is the shape of the work, and that's what
        decides speed once there are millions of rides.
      </p>
    </div>
  )
}

function Operations({ params }: { params: OltpOlapParams }) {
  const [outcomes, setOutcomes] = useState<Record<string, SqlOutcome>>({})
  const [busy, setBusy] = useState<string | null>(null)

  async function run(id: string, sql: string) {
    setBusy(id)
    const outcome = await runFresh(sql)
    setOutcomes((o) => ({ ...o, [id]: outcome }))
    setBusy(null)
  }

  return (
    <Panel title="The app's everyday work (transactional)">
      <ol className="space-y-4">
        {params.operations.map((op) => {
          const outcome = outcomes[op.id]
          const done = outcome?.ok ? workDone(outcome.results) : null
          return (
            <li key={op.id} className="rounded border border-slate-200 p-3">
              <p className="font-medium">
                {op.label} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-normal">{op.crud}</span>
              </p>
              <p className="text-sm text-slate-600">{op.note}</p>
              <pre tabIndex={0} className="mt-2 overflow-x-auto rounded bg-code p-2 font-mono text-xs text-chalk">{op.sql}</pre>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => run(op.id, op.sql)}
                  disabled={busy !== null}
                  className="rounded bg-brand px-3 py-1 text-sm font-medium text-chalk disabled:opacity-50"
                >
                  {busy === op.id ? 'Running…' : 'Run'}
                </button>
                {done && (
                  <span className="text-sm" aria-live="polite">
                    Tables: {tablesIn(op.sql).join(', ')} · returned {plural(done.returned, 'row')} · changed {plural(done.changed, 'row')}
                  </span>
                )}
              </div>
              {outcome && (!outcome.ok || done!.returned > 0) && (
                <div className="mt-2">
                  <SqlResults outcome={outcome.ok ? { ok: true, results: [lastResultSet(outcome.results)!] } : outcome} />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

interface Answer {
  oltp: StatementResult
  star: StatementResult
  rides: string
}

function Questions({ params }: { params: OltpOlapParams }) {
  const [questionId, setQuestionId] = useState(params.questions[0]!.id)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const q = params.questions.find((x) => x.id === questionId)!

  async function runBoth() {
    setBusy(true)
    setError(null)
    const [oltp, star, scope] = await Promise.all([runFresh(q.oltp.sql), runFresh(q.star.sql), runFresh(params.scopeSql)])
    const failed = [oltp, star, scope].find((o) => !o.ok)
    if (failed && !failed.ok) setError(failed.error)
    else if (oltp.ok && star.ok && scope.ok)
      setAnswer({ oltp: lastResultSet(oltp.results)!, star: lastResultSet(star.results)!, rides: lastResultSet(scope.results)!.rows[0]![0]! })
    setBusy(false)
  }

  const sides = [
    { key: 'oltp' as const, title: 'On the operational tables', ...q.oltp },
    { key: 'star' as const, title: 'On the star schema', ...q.star },
  ]

  return (
    <Panel title="A manager's question (analytical)">
      <Choice
        label="Question"
        value={questionId}
        options={params.questions.map((x) => ({ id: x.id, label: x.label }))}
        onChange={(id) => {
          setQuestionId(id)
          setAnswer(null)
          setError(null)
        }}
      />
      <button type="button" onClick={runBoth} disabled={busy} className="mt-3 rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-50">
        {busy ? 'Running…' : 'Run both'}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {answer && (
        <p className="mt-3 rounded border border-brand bg-brand/10 p-3 text-sm" aria-live="polite">
          Both queries read all {answer.rides} rides, change nothing, and summarize them into {plural(answer.star.rows.length, 'row')}.{' '}
          {sameResult(answer.star, { rows: answer.oltp.rows }, true) ? 'Same answer from both designs.' : 'The answers differ.'}
        </p>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {sides.map((s) => {
          const tables = tablesIn(s.sql)
          return (
            <section key={s.key} aria-label={s.title} className="min-w-0 space-y-2">
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-slate-600">{s.note}</p>
              <p className="text-sm">
                {plural(tables.length, 'table')}, {plural(tables.length - 1, 'join')}: <span className="font-mono">{tables.join(', ')}</span>
              </p>
              <pre tabIndex={0} className="overflow-x-auto rounded bg-code p-2 font-mono text-xs text-chalk">{s.sql}</pre>
              {answer && <ResultTable result={answer[s.key]} />}
            </section>
          )
        })}
      </div>
    </Panel>
  )
}
