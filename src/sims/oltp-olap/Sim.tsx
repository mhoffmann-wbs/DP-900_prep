import { useState } from 'react'
import { freshDatabase } from '../../sql/engine'
import { type SqlOutcome, type StatementResult, lastResultSet, runSql, sameResult } from '../../sql/run'
import { ResultTable, SqlResults } from '../../sql/SqlViews'
import { Choice, Panel } from '../ui'
import { type Lang, translate, useLang, useT } from '../../i18n/lang'
import { type OltpOlapParams, tablesIn, workDone } from './model'

/** Runs SQL on its own fresh copy, so nothing one run changes is seen by another. */
async function runFresh(sql: string, lang: Lang): Promise<SqlOutcome> {
  try {
    const db = await freshDatabase()
    try {
      return await runSql(db, sql)
    } finally {
      await db.close()
    }
  } catch (e) {
    return { ok: false, error: translate(lang, 'sims.oltp.dbStart', { message: (e as Error).message }) }
  }
}

const plural = (lang: Lang, n: number, word: 'rows' | 'tables' | 'joins') => translate(lang, n === 1 ? `sims.oltp.${word}.one` : `sims.oltp.${word}.other`, { n })

export default function OltpOlapSim({ params }: { params: OltpOlapParams }) {
  const t = useT()
  return (
    <div className="space-y-6">
      <Operations params={params} />
      <Questions params={params} />
      <p className="text-xs text-slate-500">
        {t('sims.oltp.footnote')}
      </p>
    </div>
  )
}

function Operations({ params }: { params: OltpOlapParams }) {
  const t = useT()
  const lang = useLang()
  const [outcomes, setOutcomes] = useState<Record<string, SqlOutcome>>({})
  const [busy, setBusy] = useState<string | null>(null)

  async function run(id: string, sql: string) {
    setBusy(id)
    const outcome = await runFresh(sql, lang)
    setOutcomes((o) => ({ ...o, [id]: outcome }))
    setBusy(null)
  }

  return (
    <Panel title={t('sims.oltp.opsTitle')}>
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
                  {busy === op.id ? t('sims.common.running') : t('sims.common.run')}
                </button>
                {done && (
                  <span className="text-sm" aria-live="polite">
                    {t('sims.oltp.opsResult', { tables: tablesIn(op.sql).join(', '), returned: plural(lang, done.returned, 'rows'), changed: plural(lang, done.changed, 'rows') })}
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
  const t = useT()
  const lang = useLang()
  const [questionId, setQuestionId] = useState(params.questions[0]!.id)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const q = params.questions.find((x) => x.id === questionId)!

  async function runBoth() {
    setBusy(true)
    setError(null)
    const [oltp, star, scope] = await Promise.all([runFresh(q.oltp.sql, lang), runFresh(q.star.sql, lang), runFresh(params.scopeSql, lang)])
    const failed = [oltp, star, scope].find((o) => !o.ok)
    if (failed && !failed.ok) setError(failed.error)
    else if (oltp.ok && star.ok && scope.ok)
      setAnswer({ oltp: lastResultSet(oltp.results)!, star: lastResultSet(star.results)!, rides: lastResultSet(scope.results)!.rows[0]![0]! })
    setBusy(false)
  }

  const sides = [
    { key: 'oltp' as const, title: t('sims.oltp.sideOltp'), ...q.oltp },
    { key: 'star' as const, title: t('sims.oltp.sideStar'), ...q.star },
  ]

  return (
    <Panel title={t('sims.oltp.questionsTitle')}>
      <Choice
        label={t('sims.oltp.question')}
        value={questionId}
        options={params.questions.map((x) => ({ id: x.id, label: x.label }))}
        onChange={(id) => {
          setQuestionId(id)
          setAnswer(null)
          setError(null)
        }}
      />
      <button type="button" onClick={runBoth} disabled={busy} className="mt-3 rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-50">
        {busy ? t('sims.common.running') : t('sims.oltp.runBoth')}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {answer && (
        <p className="mt-3 rounded border border-brand bg-brand/10 p-3 text-sm" aria-live="polite">
          {t('sims.oltp.bothRead', { rides: answer.rides, rows: plural(lang, answer.star.rows.length, 'rows') })}{' '}
          {sameResult(answer.star, { rows: answer.oltp.rows }, true) ? t('sims.oltp.same') : t('sims.oltp.differ')}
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
                {t('sims.oltp.counts', { tables: plural(lang, tables.length, 'tables'), joins: plural(lang, tables.length - 1, 'joins') })}{' '}
                <span className="font-mono">{tables.join(', ')}</span>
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
