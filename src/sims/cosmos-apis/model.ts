// Cosmos DB API picker: an existing app's database decides the API; otherwise
// relationships point to Gremlin and everything else to NoSQL (lesson 3.2).
// Each API also shows the same Brightspoke rider in its own data model.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const APIS = ['nosql', 'mongodb', 'table', 'cassandra', 'gremlin'] as const
export type Api = (typeof APIS)[number]

/** What the app runs on today: nothing yet, or a database an API is compatible with. */
export const EXISTING = ['none', 'mongodb', 'table', 'cassandra'] as const
export type Existing = (typeof EXISTING)[number]

/** The rider as the API stores it: a document, rows, or vertices joined by edges. */
const view = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('document'), text: nonEmpty }),
  z.object({ kind: z.literal('rows'), columns: z.array(nonEmpty).min(2), rows: z.array(z.array(z.string())).min(2) }),
  z.object({
    kind: z.literal('graph'),
    vertices: z.array(z.object({ id: nonEmpty, label: nonEmpty })).min(2),
    edges: z.array(z.object({ from: nonEmpty, label: nonEmpty, to: nonEmpty })).min(1),
  }),
])

export const paramsSchema = z
  .object({
    existing: z.array(z.object({ id: z.enum(EXISTING), label: nonEmpty })).length(EXISTING.length),
    relationshipsLabel: nonEmpty,
    apis: z
      .array(z.object({ id: z.enum(APIS), name: nonEmpty, model: nonEmpty, language: nonEmpty, pickWhen: nonEmpty, view }))
      .length(APIS.length),
    /** Shown beside the APIs: what is not one of them. */
    notAnApi: nonEmpty,
    scenarios: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          text: nonEmpty,
          existing: z.enum(EXISTING),
          relationships: z.boolean(),
          answer: z.enum(APIS),
          why: nonEmpty,
        }),
      )
      .min(8),
  })
  .superRefine((p, ctx) => {
    for (const a of p.apis) {
      if (a.view.kind === 'rows')
        for (const row of a.view.rows)
          if (row.length !== a.view.columns.length) ctx.addIssue({ code: 'custom', message: `${a.id}: every row needs ${a.view.columns.length} cells` })
      if (a.view.kind === 'graph') {
        const ids = new Set(a.view.vertices.map((v) => v.id))
        for (const e of a.view.edges)
          if (!ids.has(e.from) || !ids.has(e.to)) ctx.addIssue({ code: 'custom', message: `${a.id}: edge ${e.from} → ${e.to} needs both vertices` })
      }
    }
  })

export type ApisParams = z.infer<typeof paramsSchema>
export type ApiInfo = ApisParams['apis'][number]

/** An existing MongoDB, Table or Cassandra app keeps its API; a new one uses Gremlin when relationships matter, else NoSQL. */
export function recommend(existing: Existing, relationships: boolean): Api {
  if (existing !== 'none') return existing
  return relationships ? 'gremlin' : 'nosql'
}
