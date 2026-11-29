import { describe, expect, it } from 'vitest'
import data from '../../content/sims/data-shapes.json'
import { SHAPES, paramsSchema, score } from './model'

const params = paramsSchema.parse(data.params)

describe('data shape sorter', () => {
  it('lists the three shapes in order and uses each at least twice', () => {
    expect(params.shapes.map((s) => s.id)).toEqual([...SHAPES])
    for (const s of SHAPES) expect(params.artefacts.filter((a) => a.shape === s).length, s).toBeGreaterThanOrEqual(2)
  })

  it('gives artefacts unique ids', () => {
    const ids = params.artefacts.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('shows unstructured artefacts, and only those, as files', () => {
    const table = params.artefacts.find((a) => a.view.kind === 'table')!
    const relabelled = { ...params, artefacts: [...params.artefacts, { ...table, id: 'odd', shape: 'unstructured' }] }
    expect(paramsSchema.safeParse(relabelled).success).toBe(false)
  })

  it('counts placed and right answers', () => {
    const [a, b] = params.artefacts
    const wrong = SHAPES.find((s) => s !== b!.shape)!
    expect(score(params.artefacts, {})).toEqual({ placed: 0, right: 0 })
    expect(score(params.artefacts, { [a!.id]: a!.shape, [b!.id]: wrong })).toEqual({ placed: 2, right: 1 })
  })
})
