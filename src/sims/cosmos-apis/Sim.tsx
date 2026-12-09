import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { interpolate, useT } from '../../i18n/lang'
import { type Api, type ApiInfo, type ApisParams, type Existing, recommend } from './model'

export default function CosmosApisSim({ params }: { params: ApisParams }) {
  const t = useT()
  const [existing, setExisting] = useState<Existing>('none')
  const [relationships, setRelationships] = useState(false)
  const [shown, setShown] = useState<Api>('nosql')
  const [picks, setPicks] = useState<Record<string, Api>>({})
  const rec = recommend(existing, relationships)
  const api = (id: Api) => params.apis.find((a) => a.id === id)!
  const answered = params.scenarios.filter((s) => picks[s.id])
  const right = answered.filter((s) => picks[s.id] === s.answer).length

  // Changing the situation shows the rider in the API it leads to.
  const update = (nextExisting: Existing, nextRelationships: boolean) => {
    setExisting(nextExisting)
    setRelationships(nextRelationships)
    setShown(recommend(nextExisting, nextRelationships))
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel title={t('sims.cosmosApis.describe')}>
          <div className="space-y-4">
            <Choice label={t('sims.cosmosApis.existing')} value={existing} options={params.existing} onChange={(e) => update(e, relationships)} />
            <label className={`flex items-start gap-2 ${existing !== 'none' ? 'text-slate-500' : ''}`}>
              <input
                type="checkbox"
                checked={relationships}
                disabled={existing !== 'none'}
                onChange={(e) => update(existing, e.target.checked)}
                className="mt-1 accent-brand"
              />
              <span>{params.relationshipsLabel}</span>
            </label>
          </div>
          <p role="status" className="mt-4 rounded border border-brand bg-brand/10 p-3">
            {interpolate(t('sims.common.bestFit', { name: '{name}' }), { name: <strong>{api(rec).name}</strong> })}
            <span className="block text-sm">{api(rec).pickWhen}</span>
          </p>
          <p className="mt-3 text-xs text-slate-500">{params.notAnApi}</p>
        </Panel>

        <Panel title={t('sims.cosmosApis.oneRider')}>
          <Choice label={t('sims.cosmosApis.showRider')} value={shown} options={params.apis.map((a) => ({ id: a.id, label: a.name.replace(/^Cosmos DB for /, '') }))} onChange={setShown} />
          <ApiView api={api(shown)} />
        </Panel>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{t('sims.cosmosApis.workloadsTitle')}</h2>
          <p className="text-sm text-slate-600" aria-live="polite">
            {answered.length === 0
              ? t('sims.cosmosApis.count', { n: params.scenarios.length })
              : t('sims.common.rightOf', { right, total: answered.length })}
            {answered.length > 0 && (
              <button type="button" onClick={() => setPicks({})} className="ml-3 rounded border px-2 py-0.5">
                {t('sims.common.startOver')}
              </button>
            )}
          </p>
        </div>
        <ol className="space-y-3">
          {params.scenarios.map((s) => {
            const pick = picks[s.id]
            return (
              <li key={s.id} className="rounded-lg border border-slate-200 bg-white p-4">
                <p>{s.text}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('sims.cosmosApis.apiFor', { text: s.text })}>
                  {params.apis.map((a) => {
                    const tone =
                      pick === undefined
                        ? 'border-slate-300'
                        : a.id === s.answer
                          ? 'border-green-600 bg-green-50'
                          : a.id === pick
                            ? 'border-red-600 bg-red-50'
                            : 'border-slate-200 text-slate-500'
                    return (
                      <button
                        key={a.id}
                        type="button"
                        disabled={pick !== undefined}
                        aria-pressed={pick === a.id}
                        onClick={() => setPicks((p) => ({ ...p, [s.id]: a.id }))}
                        className={`rounded border px-3 py-1 text-sm ${tone}`}
                      >
                        {a.name}
                      </button>
                    )
                  })}
                </div>
                {pick && (
                  <p className="mt-2 text-sm">
                    <strong className={pick === s.answer ? 'text-green-600' : 'text-red-700'}>
                      {pick === s.answer ? t('sims.common.right') : t('sims.common.wrongIs', { answer: api(s.answer).name })}
                    </strong>{' '}
                    {s.why}
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

function ApiView({ api: a }: { api: ApiInfo }) {
  const t = useT()
  const { view } = a
  return (
    <div className="mt-3 space-y-2">
      <p className="text-sm">
        {interpolate(t('sims.cosmosApis.queried', { name: '{name}', model: a.model, language: a.language }), { name: <strong>{a.name}</strong> })}
      </p>
      {view.kind === 'document' && <pre tabIndex={0} className="overflow-x-auto rounded bg-code p-3 font-mono text-xs text-chalk">{view.text}</pre>}
      {view.kind === 'rows' && (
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
                      {cell === '' ? <span className="italic text-slate-500">{t('sims.cosmosApis.none')}</span> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {view.kind === 'graph' && (
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t('sims.cosmosApis.vertices')}</p>
            <ul className="mt-1 space-y-1">
              {view.vertices.map((v) => (
                <li key={v.id} className="rounded-full border border-brand px-3 py-0.5 font-mono text-xs">
                  {v.label}: {v.id}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">{t('sims.cosmosApis.edges')}</p>
            <ul className="mt-1 space-y-1 font-mono text-xs">
              {view.edges.map((e, i) => (
                <li key={i}>
                  {e.from} <span className="text-brand-dark">—{e.label}→</span> {e.to}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
