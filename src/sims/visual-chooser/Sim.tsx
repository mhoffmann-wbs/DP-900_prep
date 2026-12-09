import { useState } from 'react'
import { Bar, Panel, Stat, lowerEn } from '../ui'
import { interpolate, useLang, useT } from '../../i18n/lang'
import { type Dataset, type VisualId, type VisualParams, pieAngles, scale, series } from './model'

export default function VisualChooserSim({ params }: { params: VisualParams }) {
  const t = useT()
  const lang = useLang()
  const [picks, setPicks] = useState<Record<string, VisualId>>({})
  const answered = params.questions.filter((q) => picks[q.id])
  const right = answered.filter((q) => picks[q.id] === q.answer).length
  const visual = (id: VisualId) => params.visuals.find((v) => v.id === id)!

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{t('sims.visual.title')}</h2>
          <p className="text-sm text-slate-600" aria-live="polite">
            {answered.length === 0
              ? t('sims.visual.count', { n: params.questions.length })
              : t('sims.common.rightOf', { right, total: answered.length })}
            {answered.length > 0 && (
              <button type="button" onClick={() => setPicks({})} className="ml-3 rounded border px-2 py-0.5">
                {t('sims.common.startOver')}
              </button>
            )}
          </p>
        </div>
        <ol className="space-y-3">
          {params.questions.map((q) => {
            const pick = picks[q.id]
            return (
              <li key={q.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-medium">{q.text}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('sims.visual.visualFor', { text: q.text })}>
                  {params.visuals.map((v) => {
                    const tone =
                      pick === undefined
                        ? 'border-slate-300'
                        : v.id === q.answer
                          ? 'border-green-600 bg-green-50'
                          : v.id === pick
                            ? 'border-red-600 bg-red-50'
                            : 'border-slate-200 text-slate-500'
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={pick !== undefined}
                        aria-pressed={pick === v.id}
                        onClick={() => setPicks((p) => ({ ...p, [q.id]: v.id }))}
                        className={`rounded border px-3 py-1 text-sm ${tone}`}
                      >
                        {v.name}
                      </button>
                    )
                  })}
                </div>
                {pick && (
                  <div className="mt-3 space-y-3">
                    <p className="text-sm">
                      <strong className={pick === q.answer ? 'text-green-600' : 'text-red-700'}>
                        {pick === q.answer ? t('sims.common.right') : t('sims.visual.itsA', { name: lowerEn(lang, visual(q.answer).name) })}
                      </strong>{' '}
                      {q.why}
                      {pick !== q.answer &&
                        t('sims.visual.isFor', { name: lowerEn(lang, visual(pick).name), bestFor: lowerEn(lang, visual(pick).bestFor) })}
                    </p>
                    <figure className="rounded border border-slate-200 p-3">
                      <figcaption className="mb-2 text-xs text-slate-500">{t('sims.visual.mockup', { name: visual(q.answer).name })}</figcaption>
                      <Mockup visual={q.answer} data={params.datasets[q.dataset]!} />
                    </figure>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <ModelExplorer params={params} />
    </div>
  )
}

/** Slice colours, from the theme so dark mode follows. */
const SLICES = ['fill-brand', 'fill-accent', 'fill-slate-400', 'fill-brand-dark']

function Mockup({ visual, data }: { visual: VisualId; data: Dataset }) {
  const t = useT()
  const points = series(data)
  const max = Math.max(...points.map((p) => p.value))
  switch (visual) {
    case 'card':
      return <Stat label={data.columns[0]!} value={data.rows[0]![0]!} />
    case 'table':
      return (
        <div tabIndex={0} className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-300">
                {data.columns.map((c) => (
                  <th key={c} scope="col" className="px-2 py-1 font-semibold">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r[0]} className="border-b border-slate-100">
                  {r.map((cell, i) => (
                    <td key={i} className={`px-2 py-1 ${i > 0 ? 'text-right font-mono' : ''}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'bar':
      return (
        <div className="space-y-1">
          {points.map((p, i) => (
            <Bar key={p.label} label={p.label} fraction={p.value / max} text={data.rows[i]!.at(-1)!} />
          ))}
        </div>
      )
    case 'line': {
      const xy = scale(points.map((p, i) => ({ x: i, y: p.value })), 300, 100)
      return (
        <svg viewBox="-4 -6 308 130" className="w-full" role="img" aria-label={t('sims.visual.lineAria', { y: data.columns[1]!, x: data.columns[0]! })}>
          <line x1={0} x2={300} y1={100} y2={100} className="stroke-slate-300" />
          <polyline points={xy.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" strokeWidth={2} className="stroke-brand" />
          {xy.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={2.5} className="fill-brand" />
          ))}
          <text x={0} y={118} className="fill-slate-500 text-[10px]">
            {points[0]!.label}
          </text>
          <text x={300} y={118} textAnchor="end" className="fill-slate-500 text-[10px]">
            {points.at(-1)!.label}
          </text>
        </svg>
      )
    }
    case 'pie': {
      const angles = pieAngles(points.map((p) => p.value))
      const total = points.reduce((a, p) => a + p.value, 0)
      const at = (a: number) => `${50 + 45 * Math.sin(a)},${50 - 45 * Math.cos(a)}`
      return (
        <div className="flex flex-wrap items-center gap-4">
          <svg viewBox="0 0 100 100" className="w-32 shrink-0" role="img" aria-label={t('sims.visual.pieAria', { y: data.columns[1]!, x: data.columns[0]! })}>
            {angles.map((s, i) => (
              <path key={i} d={`M50,50 L${at(s.start)} A45,45 0 ${s.end - s.start > Math.PI ? 1 : 0} 1 ${at(s.end)} Z`} className={SLICES[i % SLICES.length]} />
            ))}
          </svg>
          <ul className="space-y-1 text-sm">
            {points.map((p, i) => (
              <li key={p.label} className="flex items-center gap-2">
                <svg viewBox="0 0 10 10" className="h-3 w-3" aria-hidden="true">
                  <rect width={10} height={10} className={SLICES[i % SLICES.length]} />
                </svg>
                {p.label}: {t('sims.common.pct', { n: Math.round((p.value / total) * 100) })}
              </li>
            ))}
          </ul>
        </div>
      )
    }
    case 'scatter': {
      const xy = scale(data.rows.map((r) => ({ x: Number(r[0]), y: Number(r[1]) })), 300, 100)
      return (
        <svg viewBox="-24 -6 330 130" className="w-full" role="img" aria-label={t('sims.visual.scatterAria', { y: data.columns[1]!, x: data.columns[0]! })}>
          <line x1={0} x2={300} y1={100} y2={100} className="stroke-slate-300" />
          <line x1={0} x2={0} y1={0} y2={100} className="stroke-slate-300" />
          {xy.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3} className="fill-brand" />
          ))}
          <text x={300} y={118} textAnchor="end" className="fill-slate-500 text-[10px]">
            {data.columns[0]} →
          </text>
          <text x={-20} y={10} className="fill-slate-500 text-[10px]">
            ↑
          </text>
          <text x={6} y={10} className="fill-slate-500 text-[10px]">
            {data.columns[1]}
          </text>
        </svg>
      )
    }
    case 'map':
      return (
        <div>
          <div className="grid grid-cols-2 gap-1">
            {points.map((p) => (
              <div key={p.label} className="flex aspect-[2/1] flex-col items-center justify-center rounded bg-slate-100 p-2 text-center text-xs">
                <span
                  aria-hidden="true"
                  className="block rounded-full bg-brand"
                  style={{ width: `${0.6 + 1.8 * Math.sqrt(p.value / max)}rem`, height: `${0.6 + 1.8 * Math.sqrt(p.value / max)}rem` }}
                />
                <span className="mt-1">
                  {p.label}: {data.rows[points.indexOf(p)]!.at(-1)}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">{t('sims.visual.mapNote')}</p>
        </div>
      )
  }
}

/** The star schema behind the report: pick a dimension to follow its relationship, and drill through its hierarchy. */
function ModelExplorer({ params }: { params: VisualParams }) {
  const t = useT()
  const lang = useLang()
  const { model } = params
  const [table, setTable] = useState(model.dimensions[0]!.table)
  const [depth, setDepth] = useState(0)
  const dim = model.dimensions.find((d) => d.table === table)!
  const level = dim.levels[Math.min(depth, dim.levels.length - 1)]!
  const data = params.datasets[level.dataset]!
  const points = series(data)
  const max = Math.max(...points.map((p) => p.value))

  return (
    <Panel title={t('sims.visual.modelTitle')}>
      <p className="text-sm text-slate-600">
        {interpolate(t('sims.visual.modelIntro', { measure: '{measure}', fact: '{fact}' }), {
          measure: <strong>{model.measure}</strong>,
          fact: <code className="font-mono">{model.fact}</code>,
        })}
      </p>
      <div className="mt-3 grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-lg border-2 border-brand p-3 text-center font-mono text-sm">
          {model.fact}
          <span className="block font-sans text-xs text-slate-500">{t('sims.visual.factTable')}</span>
        </div>
        <span aria-hidden="true" className="text-center text-slate-400">
          <span className="sm:hidden">↕</span>
          <span className="hidden sm:inline">⟷</span>
        </span>
        <div className="flex flex-col gap-2" role="group" aria-label={t('sims.visual.dimensions')}>
          {model.dimensions.map((d) => (
            <button
              key={d.table}
              type="button"
              aria-pressed={d.table === table}
              onClick={() => {
                setTable(d.table)
                setDepth(0)
              }}
              className={`rounded border px-3 py-1 text-left font-mono text-sm ${d.table === table ? 'border-brand bg-brand text-chalk' : 'border-slate-300'}`}
            >
              {d.table}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm">
        {interpolate(t('sims.visual.relationship', { from: '{from}', to: '{to}' }), {
          from: <code className="font-mono">{model.fact}.{dim.factKey}</code>,
          to: <code className="font-mono">{dim.table}.{dim.key}</code>,
        })}
      </p>

      {dim.levels.length > 1 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span>{t('sims.visual.hierarchy')}</span>
          {dim.levels.map((l, i) => (
            <span key={l.name} className={i === depth ? 'font-semibold' : 'text-slate-500'}>
              {i > 0 && <span aria-hidden="true">› </span>}
              {l.name}
            </span>
          ))}
          <button type="button" onClick={() => setDepth((d) => d - 1)} disabled={depth === 0} className="ml-2 rounded border px-2 py-0.5 disabled:opacity-40">
            {t('sims.visual.drillUp')}
          </button>
          <button
            type="button"
            onClick={() => setDepth((d) => d + 1)}
            disabled={depth === dim.levels.length - 1}
            className="rounded border px-2 py-0.5 disabled:opacity-40"
          >
            {t('sims.visual.drillDown')}
          </button>
        </div>
      )}

      <div className="mt-3 space-y-1" aria-live="polite">
        <p className="text-xs text-slate-500">
          {t('sims.visual.revenueBy', { level: lowerEn(lang, level.name) })}
        </p>
        {points.map((p) => (
          <Bar key={p.label} label={p.label} fraction={p.value / max} text={p.value.toFixed(2)} />
        ))}
      </div>
    </Panel>
  )
}
