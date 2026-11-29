// File format inspector: the same Brightspoke rides written as CSV, JSON and
// XML (real text, so sizes are measured, not invented) and drawn as Parquet
// and Avro layouts, which are binary and shown as schematics.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const FORMATS = ['csv', 'json', 'xml', 'parquet', 'avro'] as const
export type FormatId = (typeof FORMATS)[number]
export const TEXT_FORMATS = ['csv', 'json', 'xml'] as const satisfies readonly FormatId[]

/** Avro primitive types used for the columns; numbers are written unquoted in JSON. */
const columnType = z.enum(['int', 'double', 'string'])

export const paramsSchema = z
  .object({
    columns: z.array(z.object({ name: z.string().regex(/^[a-z_]+$/), type: columnType })).min(3),
    /** Rides as their values, in column order, as the database prints them. */
    rows: z.array(z.array(nonEmpty)).min(4),
    /** Rows per Parquet row group in the drawing. */
    rowGroupSize: z.number().int().min(1),
    formats: z
      .array(
        z.object({
          id: z.enum(FORMATS),
          name: nonEmpty,
          readable: z.boolean(),
          layout: z.enum(['row', 'column']),
          /** Where the field names and types are kept. */
          schema: nonEmpty,
          bestFor: nonEmpty,
          note: nonEmpty,
        }),
      )
      .length(FORMATS.length),
  })
  .superRefine((p, ctx) => {
    for (const [i, row] of p.rows.entries())
      if (row.length !== p.columns.length) ctx.addIssue({ code: 'custom', message: `row ${i + 1} needs ${p.columns.length} values` })
    if (p.rowGroupSize >= p.rows.length) ctx.addIssue({ code: 'custom', message: 'use at least two row groups' })
  })

export type FormatsParams = z.infer<typeof paramsSchema>
type Columns = FormatsParams['columns']

const jsonValue = (value: string, type: Columns[number]['type']) => (type === 'string' ? JSON.stringify(value) : value)

export function toCsv(columns: Columns, rows: readonly string[][]): string {
  const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  return [columns.map((c) => c.name), ...rows].map((r) => r.map(quote).join(',')).join('\n')
}

export function toJson(columns: Columns, rows: readonly string[][]): string {
  const objects = rows.map((r) => `  { ${columns.map((c, i) => `"${c.name}": ${jsonValue(r[i]!, c.type)}`).join(', ')} }`)
  return `[\n${objects.join(',\n')}\n]`
}

const escapeXml = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function toXml(columns: Columns, rows: readonly string[][]): string {
  const rides = rows.map((r) => `  <ride>\n${columns.map((c, i) => `    <${c.name}>${escapeXml(r[i]!)}</${c.name}>`).join('\n')}\n  </ride>`)
  return `<rides>\n${rides.join('\n')}\n</rides>`
}

export const TEXT_RENDERERS = { csv: toCsv, json: toJson, xml: toXml } as const

/** Size of a text in bytes, as it would be saved in UTF-8. */
export const byteLength = (text: string) => new TextEncoder().encode(text).length

/** The JSON schema an Avro file carries in its header. */
export function avroSchema(columns: Columns): string {
  const fields = columns.map((c) => `    { "name": "${c.name}", "type": "${c.type}" }`)
  return `{\n  "type": "record",\n  "name": "Ride",\n  "fields": [\n${fields.join(',\n')}\n  ]\n}`
}

/** Parquet's layout: rows split into row groups, and within each group one chunk of values per column. */
export function rowGroups(columns: Columns, rows: readonly string[][], size: number) {
  const groups: { first: number; last: number; chunks: { column: string; values: string[] }[] }[] = []
  for (let start = 0; start < rows.length; start += size) {
    const slice = rows.slice(start, start + size)
    groups.push({ first: start + 1, last: start + slice.length, chunks: columns.map((c, i) => ({ column: c.name, values: slice.map((r) => r[i]!) })) })
  }
  return groups
}

/**
 * A simplified count of the values a reader goes through to answer a question
 * that needs only some columns: a row-based file is read row by row, every
 * value included; a columnar file lets the reader take just the needed columns.
 */
export const valuesRead = (layout: 'row' | 'column', rows: number, columns: number, needed: number) => rows * (layout === 'row' ? columns : needed)
