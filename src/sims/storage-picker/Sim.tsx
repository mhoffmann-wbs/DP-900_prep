import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { interpolate, useT } from '../../i18n/lang'
import { type Access, type Kind, type PickerParams, type Placement, type Scenario, type StorageService, type Tier, isRight, recommend } from './model'

export default function StoragePickerSim({ params }: { params: PickerParams }) {
  const t = useT()
  const [kind, setKind] = useState<Kind>('app-files')
  const [access, setAccess] = useState<Access>('often')
  const [picks, setPicks] = useState<Record<string, Partial<Placement>>>({})
  const rec = recommend(kind, access)
  const service = (id: StorageService) => params.services.find((s) => s.id === id)!
  const tier = (id: Tier) => params.tiers.find((x) => x.id === id)!
  const done = (p?: Partial<Placement>): p is Placement => !!p?.service && (p.service !== 'blob' || !!p.tier)
  const answered = params.scenarios.filter((s) => done(picks[s.id]))
  const right = answered.filter((s) => isRight(s, picks[s.id] as Placement)).length

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Panel title={t('sims.storagePicker.describe')}>
          <div className="space-y-4">
            <Choice label={t('sims.storagePicker.kind')} value={kind} options={params.kinds} onChange={setKind} />
            {kind === 'app-files' && <Choice label={t('sims.storagePicker.access')} value={access} options={params.access} onChange={setAccess} />}
          </div>
          <p role="status" className="mt-4 rounded border border-brand bg-brand/10 p-3">
            {rec.tier
              ? interpolate(t('sims.storagePicker.bestFitTier', { name: '{name}', tier: '{tier}' }), {
                  name: <strong>{service(rec.service).name}</strong>,
                  tier: <strong>{tier(rec.tier).name}</strong>,
                })
              : interpolate(t('sims.common.bestFit', { name: '{name}' }), { name: <strong>{service(rec.service).name}</strong> })}
            <span className="block text-sm">{service(rec.service).what}</span>
          </p>
        </Panel>

        <Panel title={t('sims.storagePicker.tiersTitle')}>
          <ol className="grid gap-2 sm:grid-cols-2" aria-label={t('sims.storagePicker.tiersAria')}>
            {params.tiers.map((ti) => (
              <li
                key={ti.id}
                aria-current={rec.tier === ti.id ? 'true' : undefined}
                className={`rounded border p-3 text-sm ${rec.tier === ti.id ? 'border-brand bg-brand/10' : 'border-slate-200'}`}
              >
                <p className="font-semibold">{ti.name}</p>
                <p>{ti.bestFor}</p>
                <p className="text-xs text-slate-500">
                  {t('sims.storagePicker.tierMeta', { stay: ti.minimumStay, delay: ti.readDelay })}
                </p>
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{t('sims.storagePicker.homeTitle')}</h2>
          <p className="text-sm text-slate-600" aria-live="polite">
            {answered.length === 0
              ? t('sims.storagePicker.count', { n: params.scenarios.length })
              : t('sims.common.rightOf', { right, total: answered.length })}
            {Object.keys(picks).length > 0 && (
              <button type="button" onClick={() => setPicks({})} className="ml-3 rounded border px-2 py-0.5">
                {t('sims.common.startOver')}
              </button>
            )}
          </p>
        </div>
        <ol className="space-y-3">
          {params.scenarios.map((s) => (
            <ScenarioCard
              key={s.id}
              scenario={s}
              params={params}
              pick={picks[s.id] ?? {}}
              finished={done(picks[s.id])}
              onPick={(p) => setPicks((all) => ({ ...all, [s.id]: { ...all[s.id], ...p } }))}
            />
          ))}
        </ol>
      </section>
    </div>
  )
}

interface CardProps {
  scenario: Scenario
  params: PickerParams
  pick: Partial<Placement>
  finished: boolean
  onPick: (p: Partial<Placement>) => void
}

/** Pick a service; picking Blob storage asks for a tier too. Feedback appears once the placement is complete. */
function ScenarioCard({ scenario: s, params, pick, finished, onPick }: CardProps) {
  const t = useT()
  const ok = finished && isRight(s, pick as Placement)
  const tone = (isAnswer: boolean, isPick: boolean) =>
    !finished ? (isPick ? 'border-brand bg-brand/10' : 'border-slate-300') : isAnswer ? 'border-green-600 bg-green-50' : isPick ? 'border-red-600 bg-red-50' : 'border-slate-200 text-slate-500'
  const answerService = params.services.find((x) => x.id === s.answer.service)!.name
  const answerText = s.answer.tier ? t('sims.storagePicker.withTier', { service: answerService, tier: params.tiers.find((x) => x.id === s.answer.tier)!.name }) : answerService
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <p>{s.text}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t('sims.sqlChooser.serviceFor', { text: s.text })}>
        {params.services.map((svc) => (
          <button
            key={svc.id}
            type="button"
            disabled={!!pick.service}
            aria-pressed={pick.service === svc.id}
            onClick={() => onPick({ service: svc.id })}
            className={`rounded border px-3 py-1 text-sm ${tone(svc.id === s.answer.service, svc.id === pick.service)}`}
          >
            {svc.name}
          </button>
        ))}
      </div>
      {pick.service === 'blob' && (
        <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label={t('sims.storagePicker.tierFor', { text: s.text })}>
          <span className="text-sm text-slate-600">{t('sims.storagePicker.tier')}</span>
          {params.tiers.map((ti) => (
            <button
              key={ti.id}
              type="button"
              disabled={!!pick.tier}
              aria-pressed={pick.tier === ti.id}
              onClick={() => onPick({ tier: ti.id })}
              className={`rounded border px-3 py-1 text-sm ${tone(ti.id === s.answer.tier, ti.id === pick.tier)}`}
            >
              {ti.name}
            </button>
          ))}
        </div>
      )}
      {finished && (
        <p className="mt-2 text-sm">
          <strong className={ok ? 'text-green-600' : 'text-red-700'}>{ok ? t('sims.common.right') : t('sims.common.wrongIs', { answer: answerText })}</strong> {s.why}
        </p>
      )}
    </li>
  )
}
