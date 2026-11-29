import { describe, expect, it } from 'vitest'
import data from '../../content/sims/visual-chooser.json'
import { freshDatabase } from '../../sql/engine'
import { lastResultSet, runSql, sameResult } from '../../sql/run'
import { VISUALS, fitsVisual, paramsSchema, pieAngles, scale, series } from './model'

const params = paramsSchema.parse(data.params)

describe('visual chooser', () => {
  it('lists every visual once and answers each with one question', () => {
    expect(params.visuals.map((v) => v.id)).toEqual([...VISUALS])
    expect(params.questions.map((q) => q.answer).sort()).toEqual([...VISUALS].sort())
  })

  it('gives each question data in the shape its visual needs', () => {
    expect(params.questions.filter((q) => !fitsVisual(q.answer, params.datasets[q.dataset]!)).map((q) => q.id)).toEqual([])
  })

  it.each(Object.entries(params.datasets))('dataset %s matches the seed database', async (_, d) => {
    const db = await freshDatabase()
    try {
      const outcome = await runSql(db, d.query)
      expect(outcome.ok, outcome.ok ? '' : outcome.error).toBe(true)
      const result = outcome.ok ? lastResultSet(outcome.results)! : { columns: [], rows: [] }
      expect(sameResult(result, d, true), `actual ${JSON.stringify(result.rows)}`).toBe(true)
    } finally {
      await db.close()
    }
  })

  it('drills the date hierarchy down to the same total at every level', () => {
    const date = params.model.dimensions.find((d) => d.table === 'dim_date')!
    const totals = date.levels.map((l) => series(params.datasets[l.dataset]!).reduce((a, p) => a + p.value, 0).toFixed(2))
    expect(new Set(totals).size).toBe(1)
    expect(totals[0]).toBe(params.datasets.total!.rows[0]![0])
  })

  it('splits a pie into slices that close the circle', () => {
    const slices = pieAngles([1, 1, 2])
    expect(slices[1]).toEqual({ start: Math.PI / 2, end: Math.PI })
    expect(slices.at(-1)!.end).toBeCloseTo(2 * Math.PI)
  })

  it('scales points into the drawing box', () => {
    expect(scale([{ x: 0, y: 0 }, { x: 10, y: 5 }], 100, 50)).toEqual([{ x: 0, y: 50 }, { x: 100, y: 0 }])
  })
})
