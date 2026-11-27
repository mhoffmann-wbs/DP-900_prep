// Integrity of the real question bank. Targets (PLAN.md §3–4) are tracked with
// `npm run content:status`, not enforced here.
import { describe, expect, it } from 'vitest'
import { GROUP_BY_ID, OBJECTIVE_BY_ID } from './blueprint'
import { ITEMS, QUESTION_FILES } from './bank'
import { QUALITY_CHECKS } from './quality'
import { itemFileSchema, itemObjectives } from './schema'
import { SERVICE_BY_ID } from './services'

describe('question bank', () => {
  it.each(Object.keys(QUESTION_FILES))('%s.json is valid and holds only its own group', (groupId) => {
    expect(GROUP_BY_ID.has(groupId)).toBe(true)
    const items = itemFileSchema.parse(QUESTION_FILES[groupId])
    for (const item of items) expect(item.groupId).toBe(groupId)
  })

  it('has unique ids', () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(ITEMS.length)
  })

  it('tags bullets of the item’s own group and services from the catalog', () => {
    for (const item of ITEMS) {
      for (const o of itemObjectives(item)) {
        expect(OBJECTIVE_BY_ID.has(o), `${item.id}: ${o}`).toBe(true)
        expect(o.startsWith(`${item.groupId}.`), `${item.id}: ${o}`).toBe(true)
      }
      for (const s of item.services ?? []) expect(SERVICE_BY_ID.has(s), `${item.id}: ${s}`).toBe(true)
    }
  })

  it.each(Object.entries(QUALITY_CHECKS))('passes %s', (_, check) => {
    expect(check(ITEMS)).toEqual([])
  })
})
