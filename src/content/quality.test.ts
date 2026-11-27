import { describe, expect, it } from 'vitest'
import { CASE, DROPDOWN, SINGLE, YESNO } from '../test/fixtures'
import { duplicateStems, keyIsLongest, keyLetterBalance, letterReferences, yesnoBalance } from './quality'

type Single = typeof SINGLE

// n single items whose key sits at `keyAt`; the key is longest in the first `longest` items.
const pool = (n: number, keyAt: (i: number) => number, longest = 0): Single[] =>
  Array.from({ length: n }, (_, i) => ({
    ...SINGLE,
    id: `1.1-${String(i).padStart(3, '0')}`,
    stem: `Question ${i}?`,
    options: [0, 1, 2, 3].map((j) => ({
      text: j === keyAt(i) ? (i < longest ? 'a much longer key' : 'key') : `opt${j}`,
      correct: j === keyAt(i),
      rationale: 'r',
    })),
  }))

const yesnoPool = (n: number, uniform: number) =>
  Array.from({ length: n }, (_, i) => ({
    ...YESNO,
    id: `3.1-${String(i).padStart(3, '0')}`,
    statements: YESNO.statements.map((s, j) => ({ ...s, text: `${s.text} (${i})`, answer: i < uniform ? true : j === 1 })),
  }))

describe('quality checks', () => {
  it('flags a key letter used in more than 40% of single-select questions', () => {
    expect(keyLetterBalance(pool(12, () => 0))).toHaveLength(1)
    expect(keyLetterBalance(pool(12, (i) => i % 4))).toEqual([])
    expect(keyLetterBalance(pool(5, () => 0))).toEqual([]) // pool too small to judge
  })

  it('keeps the key the longest option in 15–40% of single-select questions', () => {
    expect(keyIsLongest(pool(12, (i) => i % 4, 6))[0]).toMatch(/max 40%/)
    expect(keyIsLongest(pool(12, (i) => i % 4, 1))[0]).toMatch(/min 15%/)
    expect(keyIsLongest(pool(12, (i) => i % 4, 3))).toEqual([])
  })

  it('flags too many all-Yes or all-No statement sets', () => {
    expect(yesnoBalance(yesnoPool(12, 4))).toHaveLength(1)
    expect(yesnoBalance(yesnoPool(12, 3))).toEqual([])
  })

  it('flags duplicates by content, not by boilerplate stems', () => {
    expect(duplicateStems([SINGLE, { ...SINGLE, id: '1.1-002' }])).toEqual(['1.1-002 duplicates 1.1-001'])
    expect(duplicateStems(yesnoPool(2, 0))).toEqual([])
    expect(duplicateStems([DROPDOWN, { ...DROPDOWN, id: '2.1-003' }])).toHaveLength(1)
    expect(duplicateStems([CASE, { ...CASE, id: '2.2-002' }])).toHaveLength(1)
  })

  it('flags explanations and rationales that cite option letters, in case parts too', () => {
    for (const explanation of ['Option B is right.', 'So (C) wins.', 'The answer A is a trap.'])
      expect(letterReferences([{ ...SINGLE, explanation }])).toHaveLength(1)
    const part = { ...CASE.parts[0]!, explanation: 'Choice D is wrong.' }
    expect(letterReferences([{ ...CASE, parts: [part, CASE.parts[1]!, CASE.parts[2]!] }])).toHaveLength(1)
    expect(letterReferences([SINGLE, YESNO, DROPDOWN, CASE])).toEqual([])
  })
})
