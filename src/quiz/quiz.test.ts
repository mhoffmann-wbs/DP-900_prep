import { describe, expect, it } from 'vitest'
import { GROUPS } from '../content/blueprint'
import { type Item, scoredCount } from '../content/schema'
import { CASE, DROPDOWN, MATCH, MULTI, ORDER, SINGLE, YESNO } from '../test/fixtures'
import { freshResponse } from './answer'
import { type Response, emptyResponse, grade, isAnswered, scoreParts } from './grade'
import { groupWeights, practicePool } from './pools'
import { seededRng } from './random'
import { scoreMock } from './results'
import { MOCK_EXTENDED_QUESTIONS, buildFocusSet, buildMixedSet, buildMockExam, orderLeastMastered } from './sampler'

const points = (item: Item, r: Response) => scoreParts(item, r).map((p) => `${p.earned}/${p.possible}`)

describe('grading', () => {
  it('grades single items by the key', () => {
    expect(grade(SINGLE, { kind: 'single', choice: 1 })).toBe(true)
    expect(points(SINGLE, { kind: 'single', choice: 0 })).toEqual(['0/1'])
  })

  it('gives multi items a point per correct pick, with no penalty for wrong ones', () => {
    expect(points(MULTI, { kind: 'multi', choices: [1, 0] })).toEqual(['2/2'])
    expect(points(MULTI, { kind: 'multi', choices: [0, 2] })).toEqual(['1/2'])
    expect(grade(MULTI, { kind: 'multi', choices: [0, 2] })).toBe(false)
    expect(isAnswered(MULTI, { kind: 'multi', choices: [0] })).toBe(false)
  })

  it('gives yes/no sets a point per statement', () => {
    expect(points(YESNO, { kind: 'yesno', answers: [false, true, false] })).toEqual(['3/3'])
    expect(points(YESNO, { kind: 'yesno', answers: [true, true, false] })).toEqual(['2/3'])
    expect(isAnswered(YESNO, { kind: 'yesno', answers: [true, null, false] })).toBe(false)
  })

  it('gives dropdowns a point per blank', () => {
    const [ddl] = DROPDOWN.blanks[1]!.options
    expect(points(DROPDOWN, { kind: 'dropdown', picks: ['DROP', ddl!] })).toEqual(['2/2'])
    expect(points(DROPDOWN, { kind: 'dropdown', picks: ['DELETE', ddl!] })).toEqual(['1/2'])
    expect(isAnswered(DROPDOWN, emptyResponse(DROPDOWN))).toBe(false)
  })

  it('gives drag and drop a point per target', () => {
    const values = MATCH.pairs.map((p) => p.value)
    expect(points(MATCH, { kind: 'match', picks: values })).toEqual(['3/3'])
    expect(points(MATCH, { kind: 'match', picks: [values[0]!, 'Azure Cosmos DB for Table', values[2]!] })).toEqual(['2/3'])
    expect(isAnswered(MATCH, { kind: 'match', picks: [values[0]!, '', ''] })).toBe(false)
  })

  it('grades build lists all or nothing, and starts them scrambled', () => {
    expect(grade(ORDER, { kind: 'order', order: [0, 1, 2], offered: [0, 1, 2] })).toBe(true)
    expect(points(ORDER, { kind: 'order', order: [1, 0, 2], offered: [0, 1, 2] })).toEqual(['0/1'])
    for (let n = 0; n < 20; n++) expect(grade(ORDER, freshResponse(ORDER))).toBe(false)
  })

  it('builds lists with distractors from an empty answer area', () => {
    const picking = { ...ORDER, distractors: ['Copy every file to Azure Files'] }
    const fresh = freshResponse(picking)
    expect(fresh).toMatchObject({ kind: 'order', order: [] })
    expect(fresh.kind === 'order' && [...fresh.offered].sort()).toEqual([0, 1, 2, 3])
    expect(isAnswered(picking, fresh)).toBe(false)
    expect(grade(picking, { kind: 'order', order: [0, 1, 2], offered: [3, 2, 1, 0] })).toBe(true)
    expect(grade(picking, { kind: 'order', order: [0, 1, 3], offered: [3, 2, 1, 0] })).toBe(false)
  })

  it('scores each case-study part separately, with partial credit inside a part', () => {
    const r: Response = {
      kind: 'case',
      parts: [
        { kind: 'single', choice: 0 },
        { kind: 'single', choice: 1 },
        { kind: 'yesno', answers: [true, false, false] },
      ],
    }
    expect(points(CASE, r)).toEqual(['1/1', '0/1', '2/3'])
    expect(grade(CASE, r)).toBe(false)
    expect(isAnswered(CASE, emptyResponse(CASE))).toBe(false)
    expect(isAnswered(CASE, r)).toBe(true)
  })
})

// A synthetic bank: `perGroup` single items for every group, plus extended items.
function bank(perGroup: number, extended = true): Item[] {
  const items: Item[] = []
  for (const g of GROUPS) {
    const objectives = [`${g.id}.1`]
    for (let n = 0; n < perGroup; n++) {
      items.push({ ...SINGLE, id: `${g.id}-${String(n).padStart(3, '0')}`, groupId: g.id, objectives, stem: `${g.id} q${n}` })
    }
    if (extended) {
      items.push({ ...ORDER, id: `${g.id}-900`, groupId: g.id, objectives, stem: `${g.id} order` })
      items.push({ ...MATCH, id: `${g.id}-901`, groupId: g.id, objectives, stem: `${g.id} match` })
      items.push({ ...CASE, id: `${g.id}-902`, groupId: g.id, parts: CASE.parts.map((p) => ({ ...p, objectives })) })
    }
  }
  return items
}

const questionsPerDomain = (items: Item[]) => {
  const counts: Record<string, number> = {}
  for (const i of items) counts[i.groupId[0]!] = (counts[i.groupId[0]!] ?? 0) + scoredCount(i)
  return counts
}

describe('mock exam', () => {
  it('has 50 core questions in 45 minutes, allocated 15 · 12 · 9 · 14', () => {
    const exam = buildMockExam(bank(30), false, new Set(), seededRng(1))
    expect(exam).toMatchObject({ questions: 50, minutes: 45, shortfall: 0, extended: false })
    expect(questionsPerDomain(exam.items)).toEqual({ 1: 15, 2: 12, 3: 9, 4: 14 })
    expect(exam.items.every((i) => i.kind === 'single')).toBe(true)
  })

  it('swaps in about 8 extended questions with at most one case study, keeping the domain counts', () => {
    for (let seed = 0; seed < 10; seed++) {
      const exam = buildMockExam(bank(30), true, new Set(), seededRng(seed))
      expect(exam.questions).toBe(50)
      expect(questionsPerDomain(exam.items)).toEqual({ 1: 15, 2: 12, 3: 9, 4: 14 })
      expect(exam.items.filter((i) => i.kind === 'case')).toHaveLength(1)
      const extended = exam.items.filter((i) => i.kind !== 'single').reduce((n, i) => n + scoredCount(i), 0)
      expect(extended).toBe(MOCK_EXTENDED_QUESTIONS)
    }
  })

  it('fills extended slots with core questions when the bank has no extended items', () => {
    const exam = buildMockExam(bank(30, false), true, new Set(), seededRng(2))
    expect(exam.questions).toBe(50)
  })

  it('prefers unseen items', () => {
    const items = bank(30, false)
    const seen = new Set(items.filter((i) => Number(i.id.slice(-3)) < 10).map((i) => i.id))
    const exam = buildMockExam(items, false, seen, seededRng(3))
    expect(exam.items.some((i) => seen.has(i.id))).toBe(false)
  })

  it('scales the time to the real pace when the bank is short', () => {
    const exam = buildMockExam(bank(1, false), false, new Set(), seededRng(4))
    expect(exam.questions).toBe(11)
    expect(exam.shortfall).toBe(39)
    expect(exam.minutes).toBe(Math.round((45 * 11) / 50))
  })
})

describe('practice sets', () => {
  it('leaves out extended kinds when the learner turns them off', () => {
    expect(practicePool(bank(2), false).every((i) => i.kind === 'single')).toBe(true)
    expect(practicePool(bank(2), true).some((i) => i.kind === 'case')).toBe(true)
  })

  it('weights groups by domain midpoint so they sum to 95', () => {
    const total = [...groupWeights().values()].reduce((a, b) => a + b, 0)
    expect(total).toBeCloseTo(27.5 + 22.5 + 17.5 + 27.5)
  })

  it('draws mixed sets of the requested size without repeats', () => {
    const set = buildMixedSet(bank(5, false), groupWeights(), 25, seededRng(5))
    expect(set).toHaveLength(25)
    expect(new Set(set.map((i) => i.id)).size).toBe(25)
  })

  it('puts least-mastered items first', () => {
    const pool = bank(3, false)
    const streakOf = (id: string) => (id.endsWith('000') ? 0 : 5)
    expect(orderLeastMastered(pool, streakOf, seededRng(6)).slice(0, GROUPS.length).every((i) => i.id.endsWith('000'))).toBe(true)
    expect(buildFocusSet(pool, groupWeights(), 10, streakOf, seededRng(7))).toHaveLength(10)
  })
})

describe('mock score', () => {
  it('scores in points, case parts included, and estimates the scaled score', () => {
    const score = scoreMock([SINGLE, CASE], (item) => (item.kind === 'case' ? [{ earned: 1, possible: 1 }, { earned: 0, possible: 1 }, { earned: 2, possible: 3 }] : [{ earned: 1, possible: 1 }]))
    expect(score).toMatchObject({ earned: 4, possible: 6, percent: 67, scaled: 667, passed: false })
    expect(score.domains.find((d) => d.id === '2')).toMatchObject({ earned: 3, possible: 5 })
    expect(score.groups.map((g) => g.id)).toEqual(['1.1', '2.2'])
  })
})
