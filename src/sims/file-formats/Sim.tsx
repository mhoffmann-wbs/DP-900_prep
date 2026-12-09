import { useState } from 'react'
import { Bar, Choice, Panel, Stat } from '../ui'
import { interpolate, useT } from '../../i18n/lang'
import { type FormatId, type FormatsParams, TEXT_FORMATS, TEXT_RENDERERS, avroSchema, byteLength, rowGroups, valuesRead } from './model'

const isText = (id: FormatId): id is (typeof TEXT_FORMATS)[number] => (TEXT_FORMATS as readonly string[]).includes(id)

export default function FileFormatsSim({ params }: { params: FormatsParams }) {
  const t = useT()
  const [formatId, setFormatId] = useState<FormatId>('csv')
  const [needed, setNeeded] = useState<string[]>(['distance_km'])
  const format = params.formats.find((f) => f.id === formatId)!
  const sizes = TEXT_FORMATS.map((id) => ({ id, bytes: byteLength(TEXT_RENDERERS[id](params.columns, params.rows)) }))
  const largest = Math.max(...sizes.map((s) => s.bytes))
  const total = params.rows.length * params.columns.length

  const toggle = (name: string) => setNeeded((n) => (n.includes(name) ? n.filter((x) => x !== name) : [...n, name]))

  return (
    <div className="space-y-6">
      <Choice
        label={t('sims.fileFormats.format')}
        value={formatId}
        options={params.formats.map((f) => ({ id: f.id, label: f.name.replace(/ \(.*\)$/, '') }))}
        onChange={setFormatId}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title={isText(formatId) ? t('sims.fileFormats.inFile', { name: format.name }) : t('sims.fileFormats.layout', { name: format.name })}>
          {isText(formatId) ? (
            <>
              <pre tabIndex={0} className="max-h-96 overflow-auto rounded bg-code p-3 font-mono text-xs text-chalk">{TEXT_RENDERERS[formatId](params.columns, params.rows)}</pre>
              <p className="mt-2 text-xs text-slate-500">
                {t('sims.fileFormats.bytesOfText', { bytes: sizes.find((s) => s.id === formatId)!.bytes, rows: params.rows.length })}
              </p>
            </>
          ) : formatId === 'parquet' ? (
            <ParquetLayout params={params} needed={needed} />
          ) : (
            <AvroLayout params={params} />
          )}
        </Panel>

        <Panel title={t('sims.fileFormats.glance')}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t('sims.fileFormats.readable')} value={format.readable ? t('sims.common.yes') : t('sims.common.no')} />
            <Stat label={t('sims.fileFormats.storedBy')} value={format.layout === 'row' ? t('sims.fileFormats.row') : t('sims.fileFormats.column')} />
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="font-medium">{t('sims.fileFormats.fieldNames')}</dt>
              <dd>{format.schema}</dd>
            </div>
            <div>
              <dt className="font-medium">{t('sims.fileFormats.bestFor')}</dt>
              <dd>{format.bestFor}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-slate-600">{format.note}</p>
        </Panel>
      </div>

      <Panel title={t('sims.fileFormats.sizeTitle')}>
        <div className="space-y-2">
          {sizes.map((s) => (
            <Bar key={s.id} label={s.id.toUpperCase()} fraction={s.bytes / largest} text={t('sims.common.bytes', { n: s.bytes })} muted={s.id !== formatId} />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {t('sims.fileFormats.sizeNote')}
        </p>
      </Panel>

      <Panel title={t('sims.fileFormats.readingTitle')}>
        <p className="text-sm">{t('sims.fileFormats.meiQuestion')}</p>
        <fieldset className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <legend className="sr-only">{t('sims.fileFormats.columnsNeeded')}</legend>
          {params.columns.map((c) => (
            <label key={c.name} className="flex items-center gap-1 font-mono text-sm">
              <input type="checkbox" checked={needed.includes(c.name)} onChange={() => toggle(c.name)} className="accent-brand" />
              {c.name}
            </label>
          ))}
        </fieldset>
        <div className="mt-3 space-y-2" aria-live="polite">
          {params.formats.map((f) => {
            const n = valuesRead(f.layout, params.rows.length, params.columns.length, needed.length)
            return <Bar key={f.id} label={f.name.replace(/ \(.*\)$/, '')} fraction={n / total} text={String(n)} muted={f.layout === 'row'} />
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {t('sims.fileFormats.readNote', { total })}
        </p>
      </Panel>
    </div>
  )
}

function ParquetLayout({ params, needed }: { params: FormatsParams; needed: string[] }) {
  const t = useT()
  const groups = rowGroups(params.columns, params.rows, params.rowGroupSize)
  return (
    <div className="space-y-3 text-xs">
      {groups.map((g, i) => (
        <section key={g.first} aria-label={t('sims.fileFormats.rowGroup', { n: i + 1 })} className="rounded border border-slate-300 p-2">
          <p className="mb-1 font-semibold">
            {t('sims.fileFormats.rowGroup', { n: i + 1 })}{' '}
            <span className="font-normal text-slate-500">{t('sims.fileFormats.ridesRange', { first: g.first, last: g.last })}</span>
          </p>
          <ul className="space-y-1">
            {g.chunks.map((c) => {
              const used = needed.includes(c.column)
              return (
                <li key={c.column} className={`overflow-x-auto rounded px-2 py-1 font-mono whitespace-nowrap ${used ? 'bg-brand/15' : 'bg-slate-100 text-slate-500'}`}>
                  <span className="font-semibold">{c.column}</span>: {c.values.join(' · ')}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      <p className="rounded border border-dashed border-slate-300 p-2">
        {interpolate(t('sims.fileFormats.metadataNote', { n: groups.length }), {
          metadata: <span className="font-semibold">{t('sims.fileFormats.metadata')}</span>,
        })}
      </p>
      <p className="text-slate-500">{t('sims.fileFormats.drawingParquet')}</p>
    </div>
  )
}

function AvroLayout({ params }: { params: FormatsParams }) {
  const t = useT()
  return (
    <div className="space-y-3 text-xs">
      <section aria-label={t('sims.fileFormats.header')} className="rounded border border-slate-300 p-2">
        <p className="mb-1 font-semibold">{t('sims.fileFormats.headerTitle')}</p>
        <pre tabIndex={0} className="overflow-x-auto rounded bg-code p-2 font-mono text-chalk">{avroSchema(params.columns)}</pre>
      </section>
      <section aria-label={t('sims.fileFormats.blockAria')} className="rounded border border-slate-300 p-2">
        <p className="mb-1 font-semibold">{t('sims.fileFormats.blockTitle')}</p>
        <ol className="space-y-1">
          {params.rows.map((r, i) => (
            <li key={i} className="overflow-x-auto rounded bg-slate-100 px-2 py-1 font-mono whitespace-nowrap">
              {r.join(' · ')}
            </li>
          ))}
        </ol>
      </section>
      <p className="text-slate-500">{t('sims.fileFormats.drawingAvro')}</p>
    </div>
  )
}
