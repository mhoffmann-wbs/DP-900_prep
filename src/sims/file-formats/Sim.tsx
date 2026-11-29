import { useState } from 'react'
import { Bar, Choice, Panel, Stat } from '../ui'
import { type FormatId, type FormatsParams, TEXT_FORMATS, TEXT_RENDERERS, avroSchema, byteLength, rowGroups, valuesRead } from './model'

const isText = (id: FormatId): id is (typeof TEXT_FORMATS)[number] => (TEXT_FORMATS as readonly string[]).includes(id)

export default function FileFormatsSim({ params }: { params: FormatsParams }) {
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
        label="Format"
        value={formatId}
        options={params.formats.map((f) => ({ id: f.id, label: f.name.replace(/ \(.*\)$/, '') }))}
        onChange={setFormatId}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title={isText(formatId) ? `${format.name}: what's in the file` : `${format.name}: how the file is laid out`}>
          {isText(formatId) ? (
            <>
              <pre tabIndex={0} className="max-h-96 overflow-auto rounded bg-code p-3 font-mono text-xs text-chalk">{TEXT_RENDERERS[formatId](params.columns, params.rows)}</pre>
              <p className="mt-2 text-xs text-slate-500">
                {sizes.find((s) => s.id === formatId)!.bytes} bytes of text for {params.rows.length} rides.
              </p>
            </>
          ) : formatId === 'parquet' ? (
            <ParquetLayout params={params} needed={needed} />
          ) : (
            <AvroLayout params={params} />
          )}
        </Panel>

        <Panel title="At a glance">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="People can read it" value={format.readable ? 'Yes' : 'No'} />
            <Stat label="Stored by" value={format.layout === 'row' ? 'Row' : 'Column'} />
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div>
              <dt className="font-medium">Field names and types</dt>
              <dd>{format.schema}</dd>
            </div>
            <div>
              <dt className="font-medium">Best for</dt>
              <dd>{format.bestFor}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-slate-600">{format.note}</p>
        </Panel>
      </div>

      <Panel title="Size of the text formats">
        <div className="space-y-2">
          {sizes.map((s) => (
            <Bar key={s.id} label={s.id.toUpperCase()} fraction={s.bytes / largest} text={`${s.bytes} B`} muted={s.id !== formatId} />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Measured from the text above: the same rides, so the difference is all field names, quotes and tags. Parquet and Avro are binary and
          compressed, so their size depends on the data and the settings; there's no honest number to show for six rows.
        </p>
      </Panel>

      <Panel title="Reading only what a question needs">
        <p className="text-sm">Mei Lin's question needs these columns:</p>
        <fieldset className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <legend className="sr-only">Columns the question needs</legend>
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
          Values each reader goes through, out of {total}. A simplified count: a row-based file is read record by record, so every value passes
          by; a columnar file lets the reader take just the column chunks it needs. With fifty columns and years of rides, that gap is why
          analytics uses Parquet.
        </p>
      </Panel>
    </div>
  )
}

function ParquetLayout({ params, needed }: { params: FormatsParams; needed: string[] }) {
  const groups = rowGroups(params.columns, params.rows, params.rowGroupSize)
  return (
    <div className="space-y-3 text-xs">
      {groups.map((g, i) => (
        <section key={g.first} aria-label={`Row group ${i + 1}`} className="rounded border border-slate-300 p-2">
          <p className="mb-1 font-semibold">
            Row group {i + 1} <span className="font-normal text-slate-500">(rides {g.first} to {g.last})</span>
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
        <span className="font-semibold">Metadata</span> describes the {groups.length} row groups and their column chunks, so a reader can jump
        straight to the highlighted chunks.
      </p>
      <p className="text-slate-500">A drawing, not the bytes: the real file is binary and compressed.</p>
    </div>
  )
}

function AvroLayout({ params }: { params: FormatsParams }) {
  return (
    <div className="space-y-3 text-xs">
      <section aria-label="Header" className="rounded border border-slate-300 p-2">
        <p className="mb-1 font-semibold">Header: the schema, written in JSON</p>
        <pre tabIndex={0} className="overflow-x-auto rounded bg-code p-2 font-mono text-chalk">{avroSchema(params.columns)}</pre>
      </section>
      <section aria-label="Block of records" className="rounded border border-slate-300 p-2">
        <p className="mb-1 font-semibold">A block of records: values only, row after row</p>
        <ol className="space-y-1">
          {params.rows.map((r, i) => (
            <li key={i} className="overflow-x-auto rounded bg-slate-100 px-2 py-1 font-mono whitespace-nowrap">
              {r.join(' · ')}
            </li>
          ))}
        </ol>
      </section>
      <p className="text-slate-500">A drawing, not the bytes: the records are binary, and an application decodes them with the header.</p>
    </div>
  )
}
