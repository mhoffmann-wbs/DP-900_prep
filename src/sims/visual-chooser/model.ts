// Visual chooser: Brightspoke questions to match with the Power BI visual
// that answers them, drawn as a mock-up from real seed-database numbers, plus
// the star-schema model behind them with a date hierarchy to drill through.
// Every dataset carries the query it came from; a test runs each one.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const VISUALS = ['table', 'card', 'bar', 'line', 'pie', 'scatter', 'map'] as const
export type VisualId = (typeof VISUALS)[number]

const dataset = z.object({ query: nonEmpty, columns: z.array(nonEmpty).min(1), rows: z.array(z.array(z.string())).min(1) })
export type Dataset = z.infer<typeof dataset>

export const paramsSchema = z
  .object({
    visuals: z.array(z.object({ id: z.enum(VISUALS), name: nonEmpty, bestFor: nonEmpty })).length(VISUALS.length),
    datasets: z.record(z.string(), dataset),
    questions: z.array(z.object({ id: z.string(), text: nonEmpty, answer: z.enum(VISUALS), dataset: nonEmpty, why: nonEmpty })).min(VISUALS.length),
    model: z.object({
      fact: nonEmpty,
      measure: nonEmpty,
      dimensions: z
        .array(
          z.object({
            table: nonEmpty,
            /** The fact table's foreign key and the dimension's key that it matches. */
            factKey: nonEmpty,
            key: nonEmpty,
            /** Hierarchy levels from top to bottom; a dimension without a hierarchy has one level. */
            levels: z.array(z.object({ name: nonEmpty, dataset: nonEmpty })).min(1),
          }),
        )
        .min(2),
    }),
  })
  .superRefine((p, ctx) => {
    const used = [...p.questions.map((q) => q.dataset), ...p.model.dimensions.flatMap((d) => d.levels.map((l) => l.dataset))]
    for (const id of used) if (!p.datasets[id]) ctx.addIssue({ code: 'custom', message: `no dataset ${id}` })
    for (const [id, d] of Object.entries(p.datasets))
      for (const row of d.rows) if (row.length !== d.columns.length) ctx.addIssue({ code: 'custom', message: `${id}: a row has the wrong number of cells` })
  })

export type VisualParams = z.infer<typeof paramsSchema>

export interface Point {
  label: string
  value: number
}

/** A two-column dataset as labelled numbers: the first column names, the last one counts. */
export const series = (d: Dataset): Point[] => d.rows.map((r) => ({ label: r[0]!, value: Number(r.at(-1)) }))

/** The shape each visual needs from its data. */
export function fitsVisual(visual: VisualId, d: Dataset): boolean {
  const numeric = (col: number) => d.rows.every((r) => r[col] !== '' && Number.isFinite(Number(r[col])))
  switch (visual) {
    case 'card':
      return d.rows.length === 1 && d.columns.length === 1 && numeric(0)
    case 'table':
      return d.columns.length >= 2
    case 'scatter':
      return d.columns.length === 2 && numeric(0) && numeric(1) && d.rows.length >= 5
    default:
      return d.columns.length === 2 && numeric(1) && d.rows.length >= 2
  }
}

/** Pie slices as start and end angles in radians, clockwise from 12 o'clock. */
export function pieAngles(values: readonly number[]): { start: number; end: number }[] {
  const total = values.reduce((a, b) => a + b, 0)
  let at = 0
  return values.map((v) => {
    const start = at
    at += (v / total) * 2 * Math.PI
    return { start, end: at }
  })
}

/** Points scaled into a width × height box (y grows downwards), for line and scatter drawings. */
export function scale(points: readonly { x: number; y: number }[], width: number, height: number) {
  const xs = points.map((p) => p.x)
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)]
  const y1 = Math.max(...points.map((p) => p.y))
  return points.map((p) => ({ x: x1 === x0 ? width / 2 : ((p.x - x0) / (x1 - x0)) * width, y: height - (p.y / (y1 || 1)) * height }))
}
