// Storage picker: what kind of data it is and how often it's read lead to an
// Azure Storage service and, for blobs, an access tier (lesson 3.1).
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const SERVICES = ['blob', 'adls', 'files', 'table'] as const
export type StorageService = (typeof SERVICES)[number]

export const TIERS = ['hot', 'cool', 'cold', 'archive'] as const
export type Tier = (typeof TIERS)[number]

/** What the data is and how it's used, one answer per service. */
export const KINDS = ['app-files', 'lake-files', 'shared-drive', 'key-value'] as const
export type Kind = (typeof KINDS)[number]

/** How often files that apps read through the API are needed, one answer per tier. */
export const ACCESS = ['often', 'sometimes', 'rarely-fast', 'almost-never'] as const
export type Access = (typeof ACCESS)[number]

const SERVICE_FOR: Record<Kind, StorageService> = { 'app-files': 'blob', 'lake-files': 'adls', 'shared-drive': 'files', 'key-value': 'table' }
const TIER_FOR: Record<Access, Tier> = { often: 'hot', sometimes: 'cool', 'rarely-fast': 'cold', 'almost-never': 'archive' }

export const paramsSchema = z
  .object({
    kinds: z.array(z.object({ id: z.enum(KINDS), label: nonEmpty })).length(KINDS.length),
    access: z.array(z.object({ id: z.enum(ACCESS), label: nonEmpty })).length(ACCESS.length),
    services: z.array(z.object({ id: z.enum(SERVICES), name: nonEmpty, what: nonEmpty })).length(SERVICES.length),
    tiers: z
      .array(z.object({ id: z.enum(TIERS), name: nonEmpty, bestFor: nonEmpty, minimumStay: nonEmpty, readDelay: nonEmpty }))
      .length(TIERS.length),
    scenarios: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          text: nonEmpty,
          kind: z.enum(KINDS),
          access: z.enum(ACCESS).optional(),
          answer: z.object({ service: z.enum(SERVICES), tier: z.enum(TIERS).optional() }),
          why: nonEmpty,
        }),
      )
      .min(8),
  })
  .superRefine((p, ctx) => {
    for (const s of p.scenarios)
      if ((s.kind === 'app-files') !== (s.access !== undefined))
        ctx.addIssue({ code: 'custom', message: `${s.id}: blob scenarios, and only they, say how often the data is read` })
  })

export type PickerParams = z.infer<typeof paramsSchema>
export type Scenario = PickerParams['scenarios'][number]

export interface Placement {
  service: StorageService
  /** Only for Blob storage. */
  tier?: Tier
}

/** The service a kind of data belongs in and, for blobs, the tier its access pattern calls for (hot when unknown). */
export function recommend(kind: Kind, access?: Access): Placement {
  const service = SERVICE_FOR[kind]
  return service === 'blob' ? { service, tier: TIER_FOR[access ?? 'often'] } : { service }
}

/** A placement is right when the service matches and, for blobs, so does the tier. */
export const isRight = (s: Scenario, p: Placement) => p.service === s.answer.service && p.tier === s.answer.tier
