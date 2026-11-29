import { describe, expect, it } from 'vitest'
import data from '../../content/sims/storage-picker.json'
import { ACCESS, KINDS, SERVICES, TIERS, isRight, paramsSchema, recommend } from './model'

const params = paramsSchema.parse(data.params)

describe('storage picker', () => {
  it('maps each kind of data to its service, with a tier only for blobs', () => {
    expect(KINDS.map((k) => recommend(k).service)).toEqual([...SERVICES])
    expect(recommend('shared-drive', 'almost-never')).toEqual({ service: 'files' })
    expect(recommend('app-files')).toEqual({ service: 'blob', tier: 'hot' })
  })

  it('moves blobs to cheaper, slower tiers as they are read less', () => {
    expect(ACCESS.map((a) => recommend('app-files', a).tier)).toEqual([...TIERS])
  })

  it('gives every scenario the placement its description leads to, using every service and tier', () => {
    expect(params.scenarios.filter((s) => !isRight(s, recommend(s.kind, s.access))).map((s) => s.id)).toEqual([])
    expect(new Set(params.scenarios.map((s) => s.answer.service))).toEqual(new Set(SERVICES))
    expect(new Set(params.scenarios.flatMap((s) => s.answer.tier ?? []))).toEqual(new Set(TIERS))
  })

  it('needs the right tier for a blob', () => {
    const blob = params.scenarios.find((s) => s.answer.tier === 'archive')!
    expect(isRight(blob, { service: 'blob', tier: 'cold' })).toBe(false)
    expect(isRight(blob, { service: 'blob', tier: 'archive' })).toBe(true)
  })

  it('lists kinds, access patterns, services and tiers in model order', () => {
    expect(params.kinds.map((k) => k.id)).toEqual([...KINDS])
    expect(params.access.map((a) => a.id)).toEqual([...ACCESS])
    expect(params.services.map((s) => s.id)).toEqual([...SERVICES])
    expect(params.tiers.map((t) => t.id)).toEqual([...TIERS])
  })
})
