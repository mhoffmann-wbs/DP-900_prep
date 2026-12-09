import { useState } from 'react'
import { Panel, lowerEn } from '../ui'
import { useLang, useT } from '../../i18n/lang'
import { type Artefact, type Shape, type ShapesParams, score } from './model'

export default function DataShapesSim({ params }: { params: ShapesParams }) {
  const t = useT()
  const lang = useLang()
  const [picks, setPicks] = useState<Record<string, Shape>>({})
  const { placed, right } = score(params.artefacts, picks)
  const label = (id: Shape) => params.shapes.find((s) => s.id === id)!.label
  const done = placed === params.artefacts.length

  return (
    <div className="space-y-6">
      <Panel title={t('sims.dataShapes.tests')}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {params.shapes.map((s) => (
            <li key={s.id} className="rounded border border-slate-200 p-3 text-sm">
              <p className="font-semibold">{s.label}</p>
              <p>{s.test}</p>
              <p className="mt-1 text-xs text-slate-500">{t('sims.dataShapes.usuallyKept', { store: s.store })}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{t('sims.dataShapes.sortTitle')}</h2>
          <p className="text-sm text-slate-600" aria-live="polite">
            {placed === 0
              ? t('sims.dataShapes.count', { n: params.artefacts.length })
              : t('sims.common.rightOf', { right, total: placed }) + (done ? t('sims.dataShapes.allSorted') : '')}
            {placed > 0 && (
              <button type="button" onClick={() => setPicks({})} className="ml-3 rounded border px-2 py-0.5">
                {t('sims.common.startOver')}
              </button>
            )}
          </p>
        </div>
        <ol className="space-y-3">
          {params.artefacts.map((a) => {
            const pick = picks[a.id]
            return (
              <li key={a.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="font-medium">{a.name}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('sims.dataShapes.kindOfData', { name: a.name })}>
                  {params.shapes.map((s) => {
                    const tone =
                      pick === undefined
                        ? 'border-slate-300'
                        : s.id === a.shape
                          ? 'border-green-600 bg-green-50'
                          : s.id === pick
                            ? 'border-red-600 bg-red-50'
                            : 'border-slate-200 text-slate-500'
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={pick !== undefined}
                        aria-pressed={pick === s.id}
                        onClick={() => setPicks((p) => ({ ...p, [a.id]: s.id }))}
                        className={`rounded border px-3 py-1 text-sm ${tone}`}
                      >
                        {s.label}
                      </button>
                    )
                  })}
                </div>
                {pick && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm">
                      <strong className={pick === a.shape ? 'text-green-600' : 'text-red-700'}>
                        {pick === a.shape ? t('sims.common.right') : t('sims.common.wrongIs', { answer: lowerEn(lang, label(a.shape)) })}
                      </strong>{' '}
                      {a.why}
                    </p>
                    <View artefact={a} />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

/** The artefact in its own form: a table to query, text to read field by field, or a file to open whole. */
function View({ artefact: { view } }: { artefact: Artefact }) {
  if (view.kind === 'table')
    return (
      <div tabIndex={0} className="overflow-x-auto rounded border border-slate-200">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-slate-100">
            <tr>
              {view.columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-2 py-1">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row, i) => (
              <tr key={i} className="border-t border-slate-100">
                {row.map((cell, j) => (
                  <td key={j} className="whitespace-nowrap px-2 py-1">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  if (view.kind === 'text')
    return (
      <figure>
        <figcaption className="text-xs text-slate-500">{view.format}</figcaption>
        <pre tabIndex={0} className="overflow-x-auto rounded bg-code p-3 font-mono text-xs text-chalk">{view.text}</pre>
      </figure>
    )
  return (
    <div className="flex items-start gap-3 rounded border border-dashed border-slate-300 p-3 text-sm">
      <span aria-hidden="true" className="rounded bg-slate-100 px-2 py-3 font-mono text-xs text-slate-500">
        BLOB
      </span>
      <div>
        <p className="font-mono">
          {view.fileName} <span className="text-slate-500">({view.size})</span>
        </p>
        <p className="text-slate-600">{view.note}</p>
      </div>
    </div>
  )
}
