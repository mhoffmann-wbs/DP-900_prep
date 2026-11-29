import { useState } from 'react'
import { Bar, Choice, Panel, Slider, Stat } from '../ui'
import { type WindowsParams, arrived, batchTotal, clock, intervals, rollingCount, rollingSeries } from './model'

type Mode = 'interval' | 'rolling'

/** Width of the timeline drawing in SVG units; it scales to the screen. */
const W = 600

export default function StreamingWindowsSim({ params }: { params: WindowsParams }) {
  const [mode, setMode] = useState<Mode>('interval')
  const [intervalSize, setIntervalSize] = useState(params.intervalSizes[1] ?? params.intervalSizes[0]!)
  const [rollingSize, setRollingSize] = useState(params.rollingSizes[0]!)
  const [now, setNow] = useState(Math.round(params.duration / 2))
  const x = (t: number) => (t / params.duration) * W
  const seen = arrived(params.events, now)
  const windows = intervals(params.events, intervalSize, now, params.duration)
  const maxCount = Math.max(1, ...intervals(params.events, intervalSize, params.duration, params.duration).map((w) => w.count))
  const rolling = rollingCount(params.events, rollingSize, now)
  const batch = batchTotal(params.events, params.duration, now)
  const latest = seen.at(-1)

  return (
    <div className="space-y-6">
      <Panel>
        <div className="grid gap-4 md:grid-cols-2">
          <Choice
            label="How the stream counts"
            value={mode}
            options={[
              { id: 'interval', label: 'Count per interval' },
              { id: 'rolling', label: 'Rolling window' },
            ]}
            onChange={setMode}
          />
          {mode === 'interval' ? (
            <Choice
              label="Interval length"
              value={String(intervalSize)}
              options={params.intervalSizes.map((s) => ({ id: String(s), label: `${s} s` }))}
              onChange={(v) => setIntervalSize(Number(v))}
            />
          ) : (
            <Choice
              label="Look back over the last"
              value={String(rollingSize)}
              options={params.rollingSizes.map((s) => ({ id: String(s), label: `${s} s` }))}
              onChange={(v) => setRollingSize(Number(v))}
            />
          )}
        </div>
        <div className="mt-4">
          <Slider
            label="Time since the stream started"
            value={now}
            min={0}
            max={params.duration}
            step={1}
            onChange={setNow}
            format={clock}
            hint={`Each tick is one event: ${params.eventLabel}. Events after the current time haven't happened yet.`}
          />
        </div>

        <svg viewBox={`0 -14 ${W} 70`} className="mt-3 w-full" role="img" aria-label={`Timeline: ${seen.length} of ${params.events.length} events have arrived by ${clock(now)}`}>
          {mode === 'interval'
            ? windows.map((w) => (
                <g key={w.start}>
                  <rect
                    x={x(w.start)}
                    y={0}
                    width={x(Math.min(w.end, params.duration)) - x(w.start)}
                    height={40}
                    className={w.closed ? 'fill-slate-100' : 'fill-accent/30'}
                  />
                  <line x1={x(w.start)} x2={x(w.start)} y1={-4} y2={44} className="stroke-slate-400" strokeDasharray="3 3" />
                  <text x={x(w.start) + 3} y={-4} className="fill-slate-500 text-[11px]">
                    {w.count}
                  </text>
                </g>
              ))
            : (
                <rect x={x(Math.max(0, now - rollingSize))} y={0} width={x(Math.min(now, rollingSize))} height={40} className="fill-accent/30" />
              )}
          <line x1={0} x2={W} y1={40} y2={40} className="stroke-slate-400" />
          {params.events.map((e) => (
            <line key={e.t} x1={x(e.t)} x2={x(e.t)} y1={12} y2={38} strokeWidth={3} className={e.t <= now ? 'stroke-brand' : 'stroke-slate-200'} />
          ))}
          <line x1={x(now)} x2={x(now)} y1={-14} y2={56} strokeWidth={2} className="stroke-red-600" />
          <text x={0} y={54} className="fill-slate-500 text-[11px]">
            0:00
          </text>
          <text x={W} y={54} textAnchor="end" className="fill-slate-500 text-[11px]">
            {clock(params.duration)}
          </text>
        </svg>
        <p className="mt-1 text-xs text-slate-500">
          {latest ? `Latest event: ${params.eventLabel} at ${latest.station}, ${clock(latest.t)}.` : 'No events yet.'}
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Stream processing">
          {mode === 'interval' ? (
            <div className="space-y-1" aria-live="polite">
              <p className="mb-2 text-sm text-slate-600">
                One count per {intervalSize}-second interval. A finished interval's count is final the moment it closes; the current one is
                still filling.
              </p>
              {windows.map((w) => (
                <Bar
                  key={w.start}
                  label={`${clock(w.start)}–${clock(w.end)}`}
                  fraction={w.count / maxCount}
                  text={w.closed ? String(w.count) : `${w.count}…`}
                  muted={!w.closed}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <Stat label={`Events in the last ${rollingSize} s`} value={String(rolling)} note={`at ${clock(now)}, updated as each event arrives`} />
              <Sparkline values={rollingSeries(params.events, rollingSize, now)} duration={params.duration} />
              <p className="text-sm text-slate-600">
                The window slides along with time: old events drop out as new ones come in, so the count goes up and down.
              </p>
            </div>
          )}
        </Panel>

        <Panel title="Nightly batch job">
          {batch === null ? (
            <p className="text-sm" role="status">
              <strong>No answer yet.</strong> The batch job runs once all the data is in. {seen.length} of {params.events.length} events have been
              collected so far.
            </p>
          ) : (
            <div className="space-y-2" role="status">
              <Stat label="Events in the whole stream" value={String(batch)} note="computed in one go, after the stream ended" />
              <p className="text-sm text-slate-600">
                The same total as all the interval counts added up, but it only arrives at the end. A real nightly job would report it hours
                later.
              </p>
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}

/** The rolling count over time, up to now. */
function Sparkline({ values, duration }: { values: number[]; duration: number }) {
  const max = Math.max(1, ...values)
  const points = values.map((v, t) => `${(t / duration) * W},${50 - (v / max) * 46}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} 54`} className="w-full" role="img" aria-label="Rolling count over time">
      <line x1={0} x2={W} y1={50} y2={50} className="stroke-slate-300" />
      <polyline points={points} fill="none" strokeWidth={2} className="stroke-brand" />
    </svg>
  )
}
