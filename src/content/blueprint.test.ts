import { describe, expect, it } from 'vitest'
import {
  BANK_TARGET,
  DOMAINS,
  GROUPS,
  LEARN_MODULES,
  MIN_ITEMS_PER_OBJECTIVE,
  MOCK,
  MODULE_BY_ID,
  OBJECTIVE_BY_ID,
  QUESTION_TARGETS,
  allocateItems,
  estimateScaledScore,
  largestRemainder,
  questionTarget,
  weightMid,
} from './blueprint'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

describe('blueprint', () => {
  it('matches the study guide: 4 domains, 11 objective groups, 30 bullets', () => {
    expect(DOMAINS.map((d) => [d.weight.min, d.weight.max])).toEqual([
      [25, 30],
      [20, 25],
      [15, 20],
      [25, 30],
    ])
    expect(GROUPS.map((g) => g.id)).toEqual(['1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '3.1', '3.2', '4.1', '4.2', '4.3'])
    expect(GROUPS.map((g) => g.objectives.length)).toEqual([3, 3, 2, 3, 4, 2, 3, 2, 3, 2, 3])
    expect(OBJECTIVE_BY_ID.size).toBe(30)
  })

  it('numbers groups within their domain and bullets within their group', () => {
    for (const g of GROUPS) {
      expect(g.id.startsWith(`${g.domainId}.`)).toBe(true)
      g.objectives.forEach((o, i) => expect(o.id).toBe(`${g.id}.${i + 1}`))
    }
  })

  it('maps every group to DP-900T00 modules and every module to a group', () => {
    expect(LEARN_MODULES.map((m) => m.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    for (const g of GROUPS) for (const m of g.modules) expect(MODULE_BY_ID.has(m), `${g.id}: ${m}`).toBe(true)
    expect(new Set(GROUPS.flatMap((g) => g.modules)).size).toBe(LEARN_MODULES.length)
  })

  it('splits by largest remainder, deterministically', () => {
    expect(largestRemainder(10, [1, 1, 1])).toEqual([4, 3, 3])
    expect(sum(largestRemainder(50, DOMAINS.map(weightMid)))).toBe(50)
  })

  it('allocates the 50-item mock by weight midpoints as 15 · 12 · 9 · 14', () => {
    expect([...allocateItems().values()]).toEqual([15, 12, 9, 14])
    expect(MOCK).toEqual({ items: 50, minutes: 45 })
  })

  it('sets per-group question targets that sum to the bank target (PLAN.md §3)', () => {
    expect([...QUESTION_TARGETS.values()]).toEqual([52, 51, 34, 51, 103, 51, 72, 48, 71, 47, 70])
    expect(sum([...QUESTION_TARGETS.values()])).toBe(BANK_TARGET)
    for (const g of GROUPS) expect(questionTarget(g.id)).toBeGreaterThanOrEqual(g.objectives.length * MIN_ITEMS_PER_OBJECTIVE)
  })

  it('estimates the scaled score linearly on 1–1,000', () => {
    expect(estimateScaledScore(0)).toBe(1)
    expect(estimateScaledScore(1)).toBe(1000)
    expect(estimateScaledScore(0.7)).toBe(700)
  })
})
