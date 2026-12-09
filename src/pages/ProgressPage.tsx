import { type ChangeEvent, useState } from 'react'
import { Link } from 'react-router'
import { ExtendedKindsToggle } from '../components/ExtendedKindsToggle'
import { DOMAINS, EXAM_FORMAT, GROUPS } from '../content/blueprint'
import { ITEMS } from '../content/bank'
import { EXERCISES } from '../content/exercises'
import { groupReadiness, weightedReadiness } from '../progress/readiness'
import { exportProgress, importProgress, useProgress } from '../progress/store'
import { useT } from '../i18n/lang'
import { practicePool, groupWeights } from '../quiz/pools'
import { useCatalog } from '../i18n/catalog'

export default function ProgressPage() {
  const t = useT()
  const cat = useCatalog()
  const pct = (n: number) => t('check.pct', { n: Math.round(n * 100) })
  const progress = useProgress()
  const pool = practicePool(ITEMS, progress.extendedInPractice)
  const weights = groupWeights()
  const rows = groupReadiness(GROUPS, pool, progress)
  const domains = DOMAINS.map((d) => ({ ...d, readiness: weightedReadiness(rows.filter((r) => r.groupId.startsWith(`${d.id}.`)), weights) }))
  const weakest = rows.filter((r) => pool.some((i) => i.groupId === r.groupId)).sort((a, b) => a.readiness - b.readiness).slice(0, 5)
  const lastMock = progress.mockResults.at(-1)

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold">{t('check.progress.title')}</h1>
        <p className="text-slate-600">{t('check.progress.intro')}</p>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label={t('check.progress.weighted')} value={pct(weightedReadiness(rows, weights))} />
        <Stat label={t('check.progress.lastMock')} value={lastMock ? String(lastMock.scaled) : '–'} hint={t('check.progress.passAt', { pass: EXAM_FORMAT.passScore })} />
        <Stat label={t('check.progress.answered')} value={String(pool.filter((i) => progress.items[i.id]).length)} hint={t('check.progress.ofTotal', { total: pool.length })} />
        <Stat label={t('check.progress.mocks')} value={String(progress.mockResults.length)} />
        <Stat label={t('check.progress.sqlSolved')} value={String(EXERCISES.filter((e) => progress.exercises[e.id]?.solvedAt).length)} hint={t('check.progress.ofTotal', { total: EXERCISES.length })} />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">{t('check.progress.byDomain')}</h2>
        <ul className="mt-3 space-y-2">
          {domains.map((d) => (
            <li key={d.id}>
              <div className="flex justify-between gap-4 text-sm">
                <span>
                  {d.id}. {cat.domain(d).title}
                </span>
                <span className="font-mono">{pct(d.readiness)}</span>
              </div>
              <div className="mt-1 h-2 rounded bg-slate-100" role="presentation">
                <div className="h-2 rounded bg-brand" style={{ width: pct(d.readiness) }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">{t('check.progress.weakest')}</h2>
          <Link to="/practice?weak=1" className="rounded bg-brand px-4 py-2 text-sm font-medium text-chalk">
            {t('check.progress.weakDrill')}
          </Link>
        </div>
        {weakest.length === 0 && <p className="mt-3 text-sm text-slate-500">{t('check.progress.noQuestions')}</p>}
        <ul className="mt-3 space-y-1 text-sm">
          {weakest.map((r) => (
            <li key={r.groupId} className="flex justify-between gap-4">
              <Link to={`/practice?objective=${r.groupId}`} className="text-brand-dark hover:underline">
                {r.groupId} {cat.title(r.groupId)}
              </Link>
              <span className="shrink-0 text-slate-500">
                {t('check.progress.seenRight', { seen: pct(r.coverage), right: pct(r.accuracy) })}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">{t('check.progress.formats')}</h2>
        <ExtendedKindsToggle part="practice" />
        <ExtendedKindsToggle part="mock" />
      </section>

      <YourData />
    </div>
  )
}

/** Progress lives in this browser only, so learners can move it between devices as a file. */
function YourData() {
  const t = useT()
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  function download() {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `dp-900-progress-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // let the same file be picked again
    if (!file) return
    if (!window.confirm(t('check.progress.confirmImport'))) return
    try {
      importProgress(await file.text())
      setMessage({ ok: true, text: t('check.progress.imported', { name: file.name }) })
    } catch (err) {
      setMessage({ ok: false, text: (err as Error).message })
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">{t('check.progress.yourData')}</h2>
      <p className="mt-1 text-sm text-slate-600">
        {t('check.progress.dataHint')}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button onClick={download} className="rounded border px-4 py-2 text-sm">
          {t('check.progress.export')}
        </button>
        <label className="cursor-pointer rounded border px-4 py-2 text-sm">
          {t('check.progress.import')}
          <input type="file" accept="application/json,.json" onChange={upload} className="sr-only" />
        </label>
      </div>
      {message && (
        <p role="status" className={`mt-2 text-sm ${message.ok ? 'text-green-600' : 'text-red-600'}`}>
          {message.text}
        </p>
      )}
    </section>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
