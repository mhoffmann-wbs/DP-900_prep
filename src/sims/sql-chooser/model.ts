// Azure SQL chooser: what the database is built on and what it needs lead to
// one of the Azure SQL family or a managed open-source service, following
// lesson 2.2's "Choosing between the three" table.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const SERVICES = ['sql-vm', 'sql-mi', 'sql-db', 'postgresql', 'mysql'] as const
export type Service = (typeof SERVICES)[number]

/** Where the database comes from: a new cloud app, an existing SQL Server, or an open-source engine. */
export const STARTS = ['new', 'sqlserver', 'postgresql', 'mysql'] as const
export type Start = (typeof STARTS)[number]

/** Needs that change the answer for SQL Server work; open-source starts ignore them. */
export const NEEDS = ['control', 'pool', 'idle', 'huge'] as const
export type Need = (typeof NEEDS)[number]

/** Ways to run Azure SQL Database that a need points to. */
export const OPTIONS = ['elastic-pool', 'serverless', 'hyperscale'] as const
export type SqlDbOption = (typeof OPTIONS)[number]

const situation = { start: z.enum(STARTS), needs: z.array(z.enum(NEEDS)) }

export const paramsSchema = z.object({
  starts: z.array(z.object({ id: z.enum(STARTS), label: nonEmpty })).length(STARTS.length),
  needs: z.array(z.object({ id: z.enum(NEEDS), label: nonEmpty })).length(NEEDS.length),
  options: z.array(z.object({ id: z.enum(OPTIONS), name: nonEmpty, what: nonEmpty })).length(OPTIONS.length),
  services: z
    .array(
      z.object({
        id: z.enum(SERVICES),
        name: nonEmpty,
        /** IaaS or PaaS. */
        model: z.enum(['IaaS', 'PaaS']),
        compatibility: nonEmpty,
        manages: nonEmpty,
        use: nonEmpty,
      }),
    )
    .length(SERVICES.length),
  scenarios: z
    .array(z.object({ id: z.string().regex(/^[a-z][a-z0-9-]*$/), text: nonEmpty, ...situation, answer: z.enum(SERVICES), why: nonEmpty }))
    .min(8),
})

export type ChooserParams = z.infer<typeof paramsSchema>

export interface Recommendation {
  service: Service
  /** Azure SQL Database options the needs point to, if that's the service. */
  options: SqlDbOption[]
}

/**
 * Open-source engines go to their managed service. For SQL Server work,
 * needing the operating system or complete control means a virtual machine
 * (IaaS); otherwise an existing SQL Server moves to Managed Instance and a new
 * cloud app gets SQL Database, whose options follow the remaining needs.
 */
export function recommend(start: Start, needs: readonly Need[]): Recommendation {
  if (start === 'postgresql' || start === 'mysql') return { service: start, options: [] }
  if (needs.includes('control')) return { service: 'sql-vm', options: [] }
  if (start === 'sqlserver') return { service: 'sql-mi', options: [] }
  const options: SqlDbOption[] = []
  if (needs.includes('pool')) options.push('elastic-pool')
  if (needs.includes('idle')) options.push('serverless')
  if (needs.includes('huge')) options.push('hyperscale')
  return { service: 'sql-db', options }
}
