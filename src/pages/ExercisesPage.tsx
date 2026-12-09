import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EnglishOnly } from '../components/EnglishOnly'
import { useLocalize } from '../i18n/content'
import { interpolate, useLang, useT } from '../i18n/lang'
import { Inline } from '../components/Inline'
import { GROUPS, GROUP_BY_ID } from '../content/blueprint'
import { EXERCISES, EXERCISE_BY_ID } from '../content/exercises'
import type { Exercise } from '../content/schema'
import { type CheckReport, checkExercise, describeProblem } from '../exercises/check'
import { recordExerciseCheck, setExerciseCode, useProgress } from '../progress/store'
import { freshDatabase } from '../sql/engine'
import { type SqlOutcome, runSql } from '../sql/run'
import { ResultTable, SqlEditor, SqlResults } from '../sql/SqlViews'
import { useCatalog } from '../i18n/catalog'

export default function ExercisesPage() {
  const t = useT()
  const { exerciseId } = useParams()
  const lang = useLang()
  const loc = useLocalize('exercises')
  if (!exerciseId) return <ExerciseIndex />
  const base = EXERCISE_BY_ID.get(exerciseId)
  const exercise = base && loc(base)
  if (!exercise) {
    return (
      <p>
        {interpolate(t('sql.ex.notFound'), {
          link: (
            <Link to="/exercises" className="underline">
              {t('sql.ex.back')}
            </Link>
          ),
        })}
      </p>
    )
  }
  return <ExerciseView key={`${exerciseId}|${lang}`} exercise={exercise} />
}

const KIND_KEY = { query: 'sql.ex.kind.query', change: 'sql.ex.kind.change' } as const

function ExerciseIndex() {
  const t = useT()
  const cat = useCatalog()
  const loc = useLocalize('exercises')
  const { exercises } = useProgress()
  const solved = EXERCISES.filter((e) => exercises[e.id]?.solvedAt).length
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('sql.ex.title')}</h1>
      <p className="text-slate-600">
        {t('sql.ex.intro', { solved, total: EXERCISES.length })}
      </p>
      <p className="text-sm text-slate-500">
        {t('sql.ex.note')}
      </p>
      {GROUPS.map((g) => {
        const list = EXERCISES.filter((e) => e.groupId === g.id).map((e) => loc(e))
        if (list.length === 0) return null
        return (
          <section key={g.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">
              {g.id} {cat.group(g).title}
            </h2>
            <ul className="mt-2 space-y-1">
              {list.map((e) => (
                <li key={e.id} className="flex items-baseline gap-2 text-sm">
                  <span className="w-4 shrink-0" aria-label={exercises[e.id]?.solvedAt ? t('sql.ex.solved') : undefined}>
                    {exercises[e.id]?.solvedAt ? '✓' : ''}
                  </span>
                  <Link to={`/exercises/${e.id}`} className="text-brand-dark hover:underline">
                    {e.title}
                  </Link>
                  {!loc.translated(e) && <EnglishOnly />}
                  <span className="text-xs text-slate-500">{t(KIND_KEY[e.check.kind])}</span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

/** Prompt text: paragraphs split by blank lines; paragraphs of "1. " or "- " lines become lists. */
function Prompt({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {text.split(/\n\s*\n/).map((para, i) => {
        const lines = para.split('\n')
        if (lines.every((l) => /^\d+\. /.test(l)))
          return (
            <ol key={i} className="list-decimal space-y-1 pl-6">
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.replace(/^\d+\. /, '')} />
                </li>
              ))}
            </ol>
          )
        if (lines.every((l) => l.startsWith('- ')))
          return (
            <ul key={i} className="list-disc space-y-1 pl-6">
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.slice(2)} />
                </li>
              ))}
            </ul>
          )
        return (
          <p key={i}>
            <Inline text={para} />
          </p>
        )
      })}
    </div>
  )
}

function ExerciseView({ exercise: ex }: { exercise: Exercise }) {
  const t = useT()
  const cat = useCatalog()
  const { exercises } = useProgress()
  const stat = exercises[ex.id]
  const group = GROUP_BY_ID.get(ex.groupId)!
  const [code, setCode] = useState(() => stat?.code ?? ex.starter)
  const [busy, setBusy] = useState<'run' | 'check' | null>(null)
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null)
  const [report, setReport] = useState<CheckReport | null>(null)
  const [hintsShown, setHintsShown] = useState(0)
  const [solutionShown, setSolutionShown] = useState(false)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const edit = (sql: string) => {
    setCode(sql)
    setExerciseCode(ex.id, sql === ex.starter ? null : sql)
  }

  // Run shows what the SQL returns on a fresh copy, without grading it.
  async function run() {
    if (busy) return
    setBusy('run')
    setReport(null)
    try {
      const db = await freshDatabase()
      try {
        setOutcome(await runSql(db, code))
      } finally {
        await db.close()
      }
    } catch (e) {
      setOutcome({ ok: false, error: t('sql.dbStartFailed', { message: (e as Error).message }) })
    } finally {
      setBusy(null)
    }
  }

  async function check() {
    if (busy) return
    setBusy('check')
    setOutcome(null)
    try {
      const result = await checkExercise(ex, code, freshDatabase)
      recordExerciseCheck(ex.id, result.passed)
      setReport(result)
    } catch (e) {
      setOutcome({ ok: false, error: t('sql.dbStartFailed', { message: (e as Error).message }) })
    } finally {
      setBusy(null)
    }
  }

  const index = EXERCISES.findIndex((e) => e.id === ex.id)
  const prev = EXERCISES[index - 1]
  const next = EXERCISES[index + 1]

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-slate-500">
          <Link to="/exercises" className="hover:underline">
            {t('sql.ex.title')}
          </Link>{' '}
          /{' '}
          <Link to={`/learn/${group.id}`} className="hover:underline">
            {group.id} {cat.group(group).title}
          </Link>
        </p>
        <h1 className="text-3xl font-bold">{ex.title}</h1>
        <p className="text-sm text-slate-600">
          {t(KIND_KEY[ex.check.kind])}
          {stat?.solvedAt ? ` · ${t('sql.ex.solvedMark')}` : ''}
        </p>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <Prompt text={ex.prompt} />
        <p className="mt-3 text-sm text-slate-500">
          {interpolate(t('sql.ex.freshCopy'), {
            link: (
              <Link to="/explore/sql" className="text-brand-dark underline">
                {t('nav.sqlPlayground')}
              </Link>
            ),
          })}
        </p>
      </section>

      <section className="space-y-3">
        <SqlEditor value={code} onChange={edit} onRun={run} rows={Math.max(6, ex.solution.split('\n').length + 1)} label={t('sql.ex.yourSql')} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={run} disabled={!!busy} className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-50">
            {busy === 'run' ? t('sql.running') : t('sql.run')}
          </button>
          <button type="button" onClick={check} disabled={!!busy} className="rounded bg-accent px-4 py-2 font-medium text-ink disabled:opacity-50">
            {busy === 'check' ? t('sql.ex.checking') : t('sql.ex.check')}
          </button>
          {code !== ex.starter && (
            <button
              type="button"
              onClick={() => {
                edit(ex.starter)
                setOutcome(null)
                setReport(null)
              }}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            >
              {t('sql.ex.resetStarter')}
            </button>
          )}
        </div>
        {outcome && <SqlResults outcome={outcome} />}
      </section>

      {report && <Report exercise={ex} report={report} next={next} />}

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">{t('sql.ex.stuck')}</h2>
        {ex.hints.slice(0, hintsShown).map((hint, i) => (
          <p key={i} className="rounded bg-slate-50 p-3 text-sm">
            <strong>{t('sql.ex.hint', { n: i + 1 })}</strong> <Inline text={hint} />
          </p>
        ))}
        <div className="flex flex-wrap gap-3">
          {hintsShown < ex.hints.length && (
            <button type="button" onClick={() => setHintsShown((n) => n + 1)} className="rounded border border-brand px-3 py-1.5 text-sm text-brand-dark">
              {t('sql.ex.showHint', { n: hintsShown + 1, total: ex.hints.length })}
            </button>
          )}
          {!solutionShown && (
            <button type="button" onClick={() => setSolutionShown(true)} className="rounded border border-slate-300 px-3 py-1.5 text-sm">
              {stat?.attempts ? t('sql.ex.showSolution') : t('sql.ex.showSolutionTry')}
            </button>
          )}
        </div>
        {solutionShown && (
          <div className="space-y-1">
            <p className="text-sm text-slate-600">{t('sql.ex.oneWay')}</p>
            <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-sm text-chalk">{ex.solution.trimEnd()}</pre>
          </div>
        )}
      </section>

      <nav aria-label={t('sql.ex.nav')} className="flex gap-3 border-t border-slate-200 pt-6">
        {prev && <NavCard ex={prev} label={t('sql.ex.prev')} align="" />}
        {next && <NavCard ex={next} label={t('sql.ex.next')} align="ml-auto text-right" />}
      </nav>
    </article>
  )
}

function NavCard({ ex: base, label, align }: { ex: Exercise; label: string; align: string }) {
  const ex = useLocalize('exercises')(base)
  return (
    <Link to={`/exercises/${ex.id}`} className={`flex-1 rounded-lg border border-slate-200 bg-white p-4 hover:border-brand ${align}`}>
      <span className="block text-xs text-slate-500">{label}</span>
      <span className="font-medium text-brand-dark">{ex.title}</span>
    </Link>
  )
}

function Report({ exercise: ex, report, next }: { exercise: Exercise; report: CheckReport; next?: Exercise }) {
  const t = useT()
  const lang = useLang()
  const isQuery = ex.check.kind === 'query'
  return (
    <section aria-label={t('sql.ex.report')} className={`space-y-3 rounded-lg border-2 p-4 ${report.passed ? 'border-green-600 bg-green-50' : 'border-red-600 bg-white'}`}>
      <h2 className="font-semibold">{report.passed ? t('sql.ex.correct') : t('sql.ex.notYet')}</h2>
      {report.messages.map((m, i) => (
        <p key={i} className="text-sm">
          {describeProblem(lang, m)}
        </p>
      ))}
      {ex.check.kind === 'change' && (
        <details className="text-sm">
          <summary className="cursor-pointer text-slate-600">{t('sql.ex.checkQuery')}</summary>
          <pre tabIndex={0} className="mt-1 overflow-x-auto rounded bg-slate-100 p-2 font-mono text-xs">{ex.check.query}</pre>
        </details>
      )}
      {!report.passed && (
        <div className="grid gap-4 md:grid-cols-2">
          {report.actual && (
            <div className="min-w-0 space-y-1">
              <h3 className="text-sm font-medium">{t(isQuery ? 'sql.ex.yourResult' : 'sql.ex.yourCheckResult')}</h3>
              <ResultTable result={report.actual} />
            </div>
          )}
          {report.expected && (
            <details className="min-w-0 space-y-1">
              <summary className="cursor-pointer text-sm font-medium">{t(isQuery ? 'sql.ex.showExpected' : 'sql.ex.showExpectedCheck')}</summary>
              <ResultTable result={report.expected} />
            </details>
          )}
        </div>
      )}
      {report.passed && next && (
        <Link to={`/exercises/${next.id}`} className="inline-block rounded bg-brand px-4 py-2 font-medium text-chalk">
          {t('sql.ex.next')}
        </Link>
      )}
    </section>
  )
}
