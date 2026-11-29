import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Inline } from '../components/Inline'
import { GROUPS, GROUP_BY_ID } from '../content/blueprint'
import { EXERCISES, EXERCISE_BY_ID } from '../content/exercises'
import type { Exercise } from '../content/schema'
import { type CheckReport, checkExercise } from '../exercises/check'
import { recordExerciseCheck, setExerciseCode, useProgress } from '../progress/store'
import { freshDatabase } from '../sql/engine'
import { type SqlOutcome, runSql } from '../sql/run'
import { ResultTable, SqlEditor, SqlResults } from '../sql/SqlViews'

export default function ExercisesPage() {
  const { exerciseId } = useParams()
  if (!exerciseId) return <ExerciseIndex />
  const exercise = EXERCISE_BY_ID.get(exerciseId)
  if (!exercise) {
    return (
      <p>
        No such exercise.{' '}
        <Link to="/exercises" className="underline">
          Back to SQL exercises
        </Link>
      </p>
    )
  }
  return <ExerciseView key={exerciseId} exercise={exercise} />
}

const KIND_LABEL = { query: 'Write a query', change: 'Change the database' }

function ExerciseIndex() {
  const { exercises } = useProgress()
  const solved = EXERCISES.filter((e) => exercises[e.id]?.solvedAt).length
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">SQL exercises</h1>
      <p className="text-slate-600">
        Tasks on Brightspoke's database, checked by running your SQL in your browser and comparing the result with a model answer. Each
        task starts from a fresh copy of the data, comes with hints revealed one at a time, and has a model solution. {solved} of{' '}
        {EXERCISES.length} solved.
      </p>
      <p className="text-sm text-slate-500">
        The exam doesn't ask you to write SQL, but it does expect you to recognize statements and what they do. Writing a few is the
        quickest way to get there.
      </p>
      {GROUPS.map((g) => {
        const list = EXERCISES.filter((e) => e.groupId === g.id)
        if (list.length === 0) return null
        return (
          <section key={g.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">
              {g.id} {g.title}
            </h2>
            <ul className="mt-2 space-y-1">
              {list.map((e) => (
                <li key={e.id} className="flex items-baseline gap-2 text-sm">
                  <span className="w-4 shrink-0" aria-label={exercises[e.id]?.solvedAt ? 'solved' : undefined}>
                    {exercises[e.id]?.solvedAt ? '✓' : ''}
                  </span>
                  <Link to={`/exercises/${e.id}`} className="text-brand-dark hover:underline">
                    {e.title}
                  </Link>
                  <span className="text-xs text-slate-500">{KIND_LABEL[e.check.kind]}</span>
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
      setOutcome({ ok: false, error: `The database couldn't start: ${(e as Error).message}` })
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
      setOutcome({ ok: false, error: `The database couldn't start: ${(e as Error).message}` })
    } finally {
      setBusy(null)
    }
  }

  const index = EXERCISES.indexOf(ex)
  const prev = EXERCISES[index - 1]
  const next = EXERCISES[index + 1]

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-slate-500">
          <Link to="/exercises" className="hover:underline">
            SQL exercises
          </Link>{' '}
          /{' '}
          <Link to={`/learn/${group.id}`} className="hover:underline">
            {group.id} {group.title}
          </Link>
        </p>
        <h1 className="text-3xl font-bold">{ex.title}</h1>
        <p className="text-sm text-slate-600">
          {KIND_LABEL[ex.check.kind]}
          {stat?.solvedAt ? ' · ✓ Solved' : ''}
        </p>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <Prompt text={ex.prompt} />
        <p className="mt-3 text-sm text-slate-500">
          Every Run and Check starts from a fresh copy of the database. To browse the tables and their columns, open the{' '}
          <Link to="/explore/sql" className="text-brand-dark underline">
            SQL playground
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <SqlEditor value={code} onChange={edit} onRun={run} rows={Math.max(6, ex.solution.split('\n').length + 1)} label="Your SQL" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={run} disabled={!!busy} className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-50">
            {busy === 'run' ? 'Running…' : 'Run'}
          </button>
          <button type="button" onClick={check} disabled={!!busy} className="rounded bg-accent px-4 py-2 font-medium text-ink disabled:opacity-50">
            {busy === 'check' ? 'Checking…' : 'Check'}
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
              Reset to starter
            </button>
          )}
        </div>
        {outcome && <SqlResults outcome={outcome} />}
      </section>

      {report && <Report exercise={ex} report={report} next={next} />}

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Stuck?</h2>
        {ex.hints.slice(0, hintsShown).map((hint, i) => (
          <p key={i} className="rounded bg-slate-50 p-3 text-sm">
            <strong>Hint {i + 1}:</strong> <Inline text={hint} />
          </p>
        ))}
        <div className="flex flex-wrap gap-3">
          {hintsShown < ex.hints.length && (
            <button type="button" onClick={() => setHintsShown((n) => n + 1)} className="rounded border border-brand px-3 py-1.5 text-sm text-brand-dark">
              Show hint {hintsShown + 1} of {ex.hints.length}
            </button>
          )}
          {!solutionShown && (
            <button type="button" onClick={() => setSolutionShown(true)} className="rounded border border-slate-300 px-3 py-1.5 text-sm">
              {stat?.attempts ? 'Show the solution' : 'Show the solution (try first!)'}
            </button>
          )}
        </div>
        {solutionShown && (
          <div className="space-y-1">
            <p className="text-sm text-slate-600">One way to solve it (yours can differ and still pass):</p>
            <pre tabIndex={0} className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-sm text-chalk">{ex.solution.trimEnd()}</pre>
          </div>
        )}
      </section>

      <nav aria-label="Exercise navigation" className="flex gap-3 border-t border-slate-200 pt-6">
        {prev && <NavCard ex={prev} label="← Previous exercise" align="" />}
        {next && <NavCard ex={next} label="Next exercise →" align="ml-auto text-right" />}
      </nav>
    </article>
  )
}

function NavCard({ ex, label, align }: { ex: Exercise; label: string; align: string }) {
  return (
    <Link to={`/exercises/${ex.id}`} className={`flex-1 rounded-lg border border-slate-200 bg-white p-4 hover:border-brand ${align}`}>
      <span className="block text-xs text-slate-500">{label}</span>
      <span className="font-medium text-brand-dark">{ex.title}</span>
    </Link>
  )
}

function Report({ exercise: ex, report, next }: { exercise: Exercise; report: CheckReport; next?: Exercise }) {
  const what = ex.check.kind === 'query' ? 'result' : 'check result'
  return (
    <section aria-label="Check results" className={`space-y-3 rounded-lg border-2 p-4 ${report.passed ? 'border-green-600 bg-green-50' : 'border-red-600 bg-white'}`}>
      <h2 className="font-semibold">{report.passed ? '✓ Correct. Well done!' : 'Not yet.'}</h2>
      {report.problems.map((p, i) => (
        <p key={i} className="text-sm">
          {p}
        </p>
      ))}
      {ex.check.kind === 'change' && (
        <details className="text-sm">
          <summary className="cursor-pointer text-slate-600">The check query</summary>
          <pre tabIndex={0} className="mt-1 overflow-x-auto rounded bg-slate-100 p-2 font-mono text-xs">{ex.check.query}</pre>
        </details>
      )}
      {!report.passed && (
        <div className="grid gap-4 md:grid-cols-2">
          {report.actual && (
            <div className="min-w-0 space-y-1">
              <h3 className="text-sm font-medium">Your {what}</h3>
              <ResultTable result={report.actual} />
            </div>
          )}
          {report.expected && (
            <details className="min-w-0 space-y-1">
              <summary className="cursor-pointer text-sm font-medium">Show the expected {what}</summary>
              <ResultTable result={report.expected} />
            </details>
          )}
        </div>
      )}
      {report.passed && next && (
        <Link to={`/exercises/${next.id}`} className="inline-block rounded bg-brand px-4 py-2 font-medium text-chalk">
          Next exercise →
        </Link>
      )}
    </section>
  )
}
