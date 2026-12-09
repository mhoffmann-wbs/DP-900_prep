import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { interpolate, useT } from '../../i18n/lang'
import { type ChooserParams, type Need, type Service, type Start, recommend } from './model'

export default function SqlChooserSim({ params }: { params: ChooserParams }) {
  const t = useT()
  const [start, setStart] = useState<Start>('new')
  const [needs, setNeeds] = useState<Need[]>([])
  const [picks, setPicks] = useState<Record<string, Service>>({})
  const rec = recommend(start, needs)
  const name = (id: Service) => params.services.find((s) => s.id === id)!.name
  const openSource = start === 'postgresql' || start === 'mysql'
  const answered = params.scenarios.filter((s) => picks[s.id])
  const right = answered.filter((s) => picks[s.id] === s.answer).length

  const toggle = (id: Need) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]))

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title={t('sims.sqlChooser.describe')}>
          <div className="space-y-4">
            <Choice label={t('sims.sqlChooser.origin')} value={start} options={params.starts} onChange={setStart} />
            <fieldset className="space-y-3" disabled={openSource}>
              <legend className="mb-1 text-sm font-medium">{t('sims.sqlChooser.needs')}</legend>
              {params.needs.map((n) => (
                <label key={n.id} className={`flex items-start gap-2 ${openSource ? 'text-slate-500' : ''}`}>
                  <input type="checkbox" checked={needs.includes(n.id)} onChange={() => toggle(n.id)} className="mt-1 accent-brand" />
                  <span>{n.label}</span>
                </label>
              ))}
              {openSource && <p className="text-xs text-slate-500">{t('sims.sqlChooser.openSource')}</p>}
            </fieldset>
          </div>
          <p role="status" className="mt-4 rounded border border-brand bg-brand/10 p-3">
            {interpolate(t('sims.common.bestFit', { name: '{name}' }), { name: <strong>{name(rec.service)}</strong> })}
            {rec.options.map((id) => {
              const o = params.options.find((x) => x.id === id)!
              return (
                <span key={id} className="block text-sm">
                  + {o.name}: {o.what}
                </span>
              )
            })}
          </p>
        </Panel>

        <Panel title={t('sims.sqlChooser.optionsTitle')}>
          <ul className="space-y-2" aria-label={t('sims.sqlChooser.servicesAria')}>
            {params.services.map((s) => (
              <li
                key={s.id}
                aria-current={s.id === rec.service ? 'true' : undefined}
                className={`rounded border p-3 text-sm ${s.id === rec.service ? 'border-brand bg-brand/10' : 'border-slate-200'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{s.name}</p>
                  <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">{s.model}</span>
                </div>
                <p>{s.use}</p>
                <p className="text-xs text-slate-500">
                  {t('sims.sqlChooser.meta', { compatibility: s.compatibility, manages: s.manages })}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{t('sims.sqlChooser.placeTitle')}</h2>
          <p className="text-sm text-slate-600" aria-live="polite">
            {answered.length === 0
              ? t('sims.sqlChooser.count', { n: params.scenarios.length })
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
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('sims.sqlChooser.serviceFor', { text: s.text })}>
                  {params.services.map((svc) => {
                    const tone =
                      pick === undefined
                        ? 'border-slate-300'
                        : svc.id === s.answer
                          ? 'border-green-600 bg-green-50'
                          : svc.id === pick
                            ? 'border-red-600 bg-red-50'
                            : 'border-slate-200 text-slate-500'
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        disabled={pick !== undefined}
                        aria-pressed={pick === svc.id}
                        onClick={() => setPicks((p) => ({ ...p, [s.id]: svc.id }))}
                        className={`rounded border px-3 py-1 text-sm ${tone}`}
                      >
                        {svc.name}
                      </button>
                    )
                  })}
                </div>
                {pick && (
                  <p className="mt-2 text-sm">
                    <strong className={pick === s.answer ? 'text-green-600' : 'text-red-700'}>
                      {pick === s.answer ? t('sims.common.right') : t('sims.common.wrongIs', { answer: name(s.answer) })}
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
