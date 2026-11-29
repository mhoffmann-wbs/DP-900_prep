import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { type NormalizationParams, type Stage, type Table, canAddStationWithoutRide, riderKeptAfterDelete, rowsToUpdate, tablesAt } from './model'

export default function NormalizationSim({ params }: { params: NormalizationParams }) {
  const [stage, setStage] = useState<Stage>(0)
  const step = params.steps[stage]!
  const tables = tablesAt(params, stage)
  const updated = params.riders.find((r) => r.id === params.update.riderId)!
  const deletedRider = params.riders.find((r) => r.id === params.rides.find((x) => x.id === params.delete.rideId)!.riderId)!
  const deletedName = `${deletedRider.firstName} ${deletedRider.lastName}`

  const updateRows = rowsToUpdate(params, stage, params.update.riderId)
  const canInsert = canAddStationWithoutRide(params, stage)
  const kept = riderKeptAfterDelete(params, stage, params.delete.rideId)

  const anomalies = [
    {
      kind: 'Update',
      label: params.update.label,
      ok: updateRows === 1,
      text:
        updateRows === 1
          ? `One row changes, in riders. Every ride picks up ${params.update.newEmail} through rider_id.`
          : `${updateRows} rows must change. Miss one and the sheet gives ${updated.firstName} two different email addresses.`,
    },
    {
      kind: 'Insert',
      label: params.insert.label,
      ok: canInsert,
      text: canInsert
        ? `One new row in stations: ${params.insert.name}, ${params.insert.district}. No ride needed.`
        : stage === 0
          ? 'There is nowhere to put it. A row in this sheet is a ride, so the station would need a made-up ride or a row full of blanks.'
          : 'Still stuck: station details live inside the rides table, so a station without a ride has no row.',
    },
    {
      kind: 'Delete',
      label: params.delete.label,
      ok: kept,
      text: kept
        ? `The ride goes, and ${deletedName} stays on record in riders.`
        : `${deletedName}'s name and email vanish with the ride: the sheet no longer knows the rider exists.`,
    },
  ]

  return (
    <div className="space-y-6">
      <Choice
        label="Design"
        value={String(stage)}
        options={params.steps.map((s, i) => ({ id: String(i), label: `${i}. ${s.title}` }))}
        onChange={(v) => setStage(Number(v) as Stage)}
      />

      <Panel title={step.title}>
        <p className="text-sm">{step.text}</p>
        {step.rules.length > 0 && (
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {step.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
        <div className="mt-4 space-y-4">
          {tables.map((t) => (
            <TableView key={t.name} table={t} highlight={updated.email} />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Highlighted: every copy of {updated.firstName}'s email. 🔑 marks a primary key, → a foreign key.
        </p>
      </Panel>

      <Panel title="Try three changes on this design">
        <ul className="space-y-3">
          {anomalies.map((a) => (
            <li key={a.kind} className={`rounded border-l-4 p-3 text-sm ${a.ok ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'}`}>
              <p className="font-medium">
                {a.kind}: {a.label}
              </p>
              <p>
                <strong className={a.ok ? 'text-green-600' : 'text-red-700'}>{a.ok ? '✓ Fine.' : '✗ Problem.'}</strong> {a.text}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

function TableView({ table, highlight }: { table: Table; highlight: string }) {
  return (
    <figure>
      <figcaption className="mb-1 font-mono text-sm font-semibold">{table.name}</figcaption>
      <div tabIndex={0} className="overflow-x-auto rounded border border-slate-200">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-slate-100">
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-2 py-1">
                  {c === table.key && <span aria-label="primary key">🔑 </span>}
                  {table.foreign?.[c] && <span aria-label={`foreign key to ${table.foreign[c]}`}>→ </span>}
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} className="border-t border-slate-100">
                {row.map((cell, j) => (
                  <td key={j} className={`whitespace-nowrap px-2 py-1 ${cell === highlight ? 'bg-accent/30 font-semibold' : ''}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
