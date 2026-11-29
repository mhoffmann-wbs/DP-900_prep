import { describe, expect, it } from 'vitest'
import data from '../../content/sims/pipeline.json'
import { STAGES, checkAssembly, isComplete, optionsFor, paramsSchema } from './model'

const params = paramsSchema.parse(data.params)

describe('pipeline builder', () => {
  it('lists the stages in pipeline order, each with at least three options', () => {
    expect(params.stages.map((s) => s.id)).toEqual([...STAGES])
    for (const s of STAGES) expect(optionsFor(params, s).length, s).toBeGreaterThanOrEqual(3)
  })

  it('gives every scenario a different right assembly', () => {
    const keys = params.scenarios.map((s) => STAGES.map((st) => s.answers[st]).join('>'))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('uses ETL, ELT and streaming, and every store but the plain data lake, in some scenario', () => {
    const used = new Set(params.scenarios.flatMap((s) => [s.answers.process, s.answers.store]))
    for (const id of ['etl', 'elt', 'stream', 'warehouse', 'lakehouse', 'eventhouse']) expect(used, id).toContain(id)
  })

  it('processes streaming scenarios as a stream and batch scenarios as ETL or ELT', () => {
    for (const s of params.scenarios) expect(s.answers.process === 'stream', s.id).toBe(s.kind === 'stream')
  })

  it('rejects an answer that belongs to another stage', () => {
    const [first] = data.params.scenarios
    const broken = { ...data.params, scenarios: [...data.params.scenarios, { ...first, id: 'broken', answers: { ...first!.answers, store: 'etl' } }] }
    expect(paramsSchema.safeParse(broken).success).toBe(false)
  })

  it('marks each stage right or wrong and needs all four picks to be complete', () => {
    const s = params.scenarios[0]!
    const picks = { ingest: s.answers.ingest, process: 'stream', store: s.answers.store }
    expect(isComplete(picks)).toBe(false)
    const results = checkAssembly(s, { ...picks, serve: s.answers.serve })
    expect(results.map((r) => r.correct)).toEqual([true, false, true, true])
    expect(results[1]).toMatchObject({ stage: 'process', pick: 'stream', answer: s.answers.process })
  })
})
