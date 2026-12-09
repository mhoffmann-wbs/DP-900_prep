import { useState } from 'react'
import { Choice, Panel } from '../ui'
import { useT } from '../../i18n/lang'
import { type NormalizationParams, type Stage, type Table, canAddStationWithoutRide, riderKeptAfterDelete, rowsToUpdate, tablesAt } from './model'

export default function NormalizationSim({ params }: { params: NormalizationParams }) {
  const t = useT()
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
      kind: t('sims.normalization.update'),
      label: params.update.label,
      ok: updateRows === 1,
      text:
        updateRows === 1
          ? t('sims.normalization.updateOne', { email: params.update.newEmail })
          : t('sims.normalization.updateMany', { n: updateRows, name: updated.firstName }),
    },
    {
      kind: t('sims.normalization.insert'),
      label: params.insert.label,
      ok: canInsert,
      text: canInsert
        ? t('sims.normalization.insertOk', { name: params.insert.name, district: params.insert.district })
        : stage === 0
          ? t('sims.normalization.insertNowhere')
          : t('sims.normalization.insertStuck'),
    },
    {
      kind: t('sims.normalization.delete'),
      label: params.delete.label,
      ok: kept,
      text: kept
        ? t('sims.normalization.deleteOk', { name: deletedName })
        : t('sims.normalization.deleteBad', { name: deletedName }),
    },
  ]

  return (
    <div className="space-y-6">
      <Choice
        label={t('sims.normalization.design')}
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
          {tables.map((tbl) => (
            <TableView key={tbl.name} table={tbl} highlight={updated.email} />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {t('sims.normalization.highlighted', { name: updated.firstName })}
        </p>
      </Panel>

      <Panel title={t('sims.normalization.tryTitle')}>
        <ul className="space-y-3">
          {anomalies.map((a) => (
            <li key={a.kind} className={`rounded border-l-4 p-3 text-sm ${a.ok ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'}`}>
              <p className="font-medium">
                {a.kind}: {a.label}
              </p>
              <p>
                <strong className={a.ok ? 'text-green-600' : 'text-red-700'}>{a.ok ? t('sims.normalization.fine') : t('sims.normalization.problem')}</strong> {a.text}
              </p>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}

function TableView({ table, highlight }: { table: Table; highlight: string }) {
  const t = useT()
  return (
    <figure>
      <figcaption className="mb-1 font-mono text-sm font-semibold">{table.name}</figcaption>
      <div tabIndex={0} className="overflow-x-auto rounded border border-slate-200">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-slate-100">
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-2 py-1">
                  {c === table.key && <span aria-label={t('sims.normalization.primaryKey')}>🔑 </span>}
                  {table.foreign?.[c] && <span aria-label={t('sims.normalization.foreignKey', { table: table.foreign[c]! })}>→ </span>}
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
