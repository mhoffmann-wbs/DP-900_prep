// Pipeline builder: for a Brightspoke scenario, pick one option at each stage
// (ingest, process, store, serve) and check the assembly. Each option says
// when it fits, so a wrong pick is explained by what that option is for.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

export const STAGES = ['ingest', 'process', 'store', 'serve'] as const
export type Stage = (typeof STAGES)[number]

const perStage = z.object({ ingest: nonEmpty, process: nonEmpty, store: nonEmpty, serve: nonEmpty })

export const paramsSchema = z
  .object({
    stages: z.array(z.object({ id: z.enum(STAGES), label: nonEmpty, question: nonEmpty })).length(STAGES.length),
    options: z.array(z.object({ id: z.string().regex(/^[a-z][a-z0-9-]*$/), stage: z.enum(STAGES), name: nonEmpty, fits: nonEmpty })).min(8),
    scenarios: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z][a-z0-9-]*$/),
          title: nonEmpty,
          kind: z.enum(['batch', 'stream']),
          brief: nonEmpty,
          /** The right option id at each stage. */
          answers: perStage,
          /** Why the right option fits this scenario, per stage. */
          why: perStage,
        }),
      )
      .min(3),
  })
  .superRefine((p, ctx) => {
    const ids = new Set<string>()
    for (const o of p.options) {
      if (ids.has(o.id)) ctx.addIssue({ code: 'custom', message: `duplicate option ${o.id}` })
      ids.add(o.id)
    }
    for (const s of p.scenarios)
      for (const stage of STAGES) {
        const o = p.options.find((x) => x.id === s.answers[stage])
        if (o?.stage !== stage) ctx.addIssue({ code: 'custom', message: `${s.id}: ${s.answers[stage]} is not a ${stage} option` })
      }
  })

export type PipelineParams = z.infer<typeof paramsSchema>
export type Scenario = PipelineParams['scenarios'][number]
export type Picks = Partial<Record<Stage, string>>

export interface StageResult {
  stage: Stage
  pick: string | undefined
  correct: boolean
  /** The right option for the stage. */
  answer: string
}

export const optionsFor = (params: PipelineParams, stage: Stage) => params.options.filter((o) => o.stage === stage)

export const isComplete = (picks: Picks) => STAGES.every((s) => picks[s])

/** One result per stage, in pipeline order. */
export function checkAssembly(scenario: Scenario, picks: Picks): StageResult[] {
  return STAGES.map((stage) => ({ stage, pick: picks[stage], correct: picks[stage] === scenario.answers[stage], answer: scenario.answers[stage] }))
}
