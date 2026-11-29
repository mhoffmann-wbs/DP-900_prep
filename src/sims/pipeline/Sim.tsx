import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { type PipelineParams, type Picks, STAGES, type Stage, checkAssembly, isComplete, optionsFor } from './model'

export default function PipelineSim({ params }: { params: PipelineParams }) {
  const [scenarioId, setScenarioId] = useState(params.scenarios[0]!.id)
  const [picks, setPicks] = useState<Picks>({})
  const [checked, setChecked] = useState(false)
  const scenario = params.scenarios.find((s) => s.id === scenarioId)!
  const results = checked ? checkAssembly(scenario, picks) : null
  const right = results?.filter((r) => r.correct).length ?? 0
  const name = (id: string | undefined) => params.options.find((o) => o.id === id)?.name ?? '?'
  const stageOf = (id: Stage) => params.stages.find((s) => s.id === id)!

  const choose = (stage: Stage, id: string) => {
    setPicks((p) => ({ ...p, [stage]: id }))
    setChecked(false)
  }

  return (
    <div className="space-y-6">
      <Choice
        label="Scenario"
        value={scenarioId}
        options={params.scenarios.map((s) => ({ id: s.id, label: `${s.title} (${s.kind === 'stream' ? 'streaming' : 'batch'})` }))}
        onChange={(id) => {
          setScenarioId(id)
          setPicks({})
          setChecked(false)
        }}
      />

      <Panel title={scenario.title}>
        <p>{scenario.brief}</p>
      </Panel>

      {/* The assembled pipeline, left to right on wide screens and top to bottom on phones. */}
      <ol aria-label="Your pipeline" className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {STAGES.map((stage, i) => {
          const result = results?.[i]
          const tone = !result ? 'border-slate-300' : result.correct ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'
          return (
            <li key={stage} className="flex flex-1 flex-col items-stretch gap-2 sm:flex-row sm:items-center">
              <div className={`flex-1 rounded-lg border-2 p-3 text-sm ${tone}`}>
                <p className="text-xs uppercase tracking-wide text-slate-500">{stageOf(stage).label}</p>
                <p className="font-medium">{picks[stage] ? name(picks[stage]) : <span className="text-slate-400">not chosen</span>}</p>
              </div>
              {i < STAGES.length - 1 && (
                <span aria-hidden="true" className="text-center text-slate-400">
                  <span className="sm:hidden">↓</span>
                  <span className="hidden sm:inline">→</span>
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div className="grid gap-4 md:grid-cols-2">
        {params.stages.map((s) => (
          <Panel key={s.id} title={`${s.label}: ${s.question}`}>
            <div className="space-y-2" role="radiogroup" aria-label={s.question}>
              {optionsFor(params, s.id).map((o) => (
                <label key={o.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="radio"
                    name={`${scenario.id}-${s.id}`}
                    checked={picks[s.id] === o.id}
                    onChange={() => choose(s.id, o.id)}
                    className="mt-1 accent-brand"
                  />
                  <span>
                    <span className="font-medium">{o.name}</span>
                    <span className="block text-xs text-slate-500">{o.fits}</span>
                  </span>
                </label>
              ))}
            </div>
          </Panel>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setChecked(true)}
          disabled={!isComplete(picks)}
          className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-40"
        >
          Check pipeline
        </button>
        {!isComplete(picks) && <span className="text-sm text-slate-500">Choose an option at all four stages.</span>}
      </div>

      {results && (
        <section aria-label="Pipeline check" className="space-y-2 rounded-lg border border-slate-200 bg-white p-4">
          <h2 role="status" className={`font-semibold ${right === STAGES.length ? 'text-green-600' : ''}`}>
            {right === STAGES.length ? '✓ The whole pipeline fits.' : `${right} of ${STAGES.length} stages fit.`}
          </h2>
          <ul className="space-y-2 text-sm">
            {results.map((r) => (
              <li key={r.stage}>
                <strong className={r.correct ? 'text-green-600' : 'text-red-600'}>
                  {r.correct ? '✓' : '✗'} {stageOf(r.stage).label}:
                </strong>{' '}
                {r.correct ? (
                  scenario.why[r.stage]
                ) : (
                  <>
                    You chose {name(r.pick)}: {params.options.find((o) => o.id === r.pick)?.fits} Here, though: {scenario.why[r.stage]} The fit
                    is <strong>{name(r.answer)}</strong>.
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
