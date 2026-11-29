// Data shape sorter: Brightspoke artefacts to classify as structured,
// semi-structured or unstructured, each shown in its own form once placed.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const SHAPES = ['structured', 'semi', 'unstructured'] as const
export type Shape = (typeof SHAPES)[number]

/** How an artefact looks: rows and columns, text such as JSON or CSV, or a file only an application can open. */
const view = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('table'), columns: z.array(nonEmpty).min(2), rows: z.array(z.array(z.string())).min(2) }),
  z.object({ kind: z.literal('text'), format: nonEmpty, text: nonEmpty }),
  z.object({ kind: z.literal('file'), fileName: nonEmpty, size: nonEmpty, note: nonEmpty }),
])

export const paramsSchema = z
  .object({
    shapes: z
      .array(z.object({ id: z.enum(SHAPES), label: nonEmpty, test: nonEmpty, store: nonEmpty }))
      .length(SHAPES.length),
    artefacts: z.array(z.object({ id: z.string().regex(/^[a-z][a-z0-9-]*$/), name: nonEmpty, shape: z.enum(SHAPES), why: nonEmpty, view })).min(8),
  })
  .superRefine((p, ctx) => {
    for (const a of p.artefacts) {
      if (a.view.kind === 'table')
        for (const row of a.view.rows)
          if (row.length !== a.view.columns.length) ctx.addIssue({ code: 'custom', message: `${a.id}: every row needs ${a.view.columns.length} cells` })
      // Only unstructured data is shown as an opaque file, and it always is.
      if ((a.view.kind === 'file') !== (a.shape === 'unstructured'))
        ctx.addIssue({ code: 'custom', message: `${a.id}: unstructured artefacts, and only they, are shown as files` })
    }
  })

export type ShapesParams = z.infer<typeof paramsSchema>
export type Artefact = ShapesParams['artefacts'][number]

/** Right answers so far, and how many artefacts have been placed. */
export function score(artefacts: readonly Artefact[], picks: Readonly<Record<string, Shape>>) {
  const placed = artefacts.filter((a) => picks[a.id])
  return { placed: placed.length, right: placed.filter((a) => picks[a.id] === a.shape).length }
}
