import { describe, expect, it } from 'vitest'
import { CASE, DROPDOWN, FIXTURES, MATCH, MULTI, ORDER, SINGLE, YESNO } from '../test/fixtures'
import { itemObjectives, itemSchema, maxPoints, scoredCount } from './schema'

const errors = (item: unknown) => itemSchema.safeParse(item).error?.issues.map((i) => i.message) ?? []

describe('item schema', () => {
  it.each(FIXTURES.map((f) => [f.kind, f]))('accepts a valid %s item', (_, item) => {
    expect(errors(item)).toEqual([])
  })

  it('requires the id to match the group', () => {
    expect(errors({ ...SINGLE, id: '1.3-001' })).toContain('id must start with "1.1-"')
  })

  it('requires exactly one key in single items and `select` keys in multi items', () => {
    const twoKeys = { ...SINGLE, options: SINGLE.options.map((o) => ({ ...o, correct: true })) }
    expect(errors(twoKeys)).toContain('has 4 correct options, expected 1')
    expect(errors({ ...MULTI, select: 3, stem: MULTI.stem.replace('TWO', 'THREE') })).toContain('has 2 correct options, expected 3')
  })

  it('requires multi stems to say how many to select', () => {
    expect(errors({ ...MULTI, stem: 'Which statements are DML?' })).toContain('stem must say "(Select TWO.)"')
  })

  it('requires three distinct yes/no statements', () => {
    expect(errors({ ...YESNO, statements: YESNO.statements.slice(0, 2) })).not.toEqual([])
    const same = YESNO.statements[0]!
    expect(errors({ ...YESNO, statements: [same, same, YESNO.statements[2]] })).toContain('has duplicate statements')
  })

  it('matches dropdown placeholders to blanks and keys to options', () => {
    expect(errors({ ...DROPDOWN, template: 'Use {{1}}.' })[0]).toMatch(/\{\{1\}\}, \{\{2\}\}/)
    expect(errors({ ...DROPDOWN, template: 'Use {{2}} then {{1}}.' })[0]).toMatch(/in order/)
    const badKey = { ...DROPDOWN.blanks[0]!, answer: 'TRUNCATE' }
    expect(errors({ ...DROPDOWN, blanks: [badKey, DROPDOWN.blanks[1]] })).toContain('answer must be one of the options')
  })

  it('checks case parts like standalone questions', () => {
    const noKey = { ...CASE.parts[1]!, kind: 'single', options: SINGLE.options.map((o) => ({ ...o, correct: false })) }
    expect(errors({ ...CASE, parts: [CASE.parts[0], noKey, CASE.parts[2]] })).toContain('has 0 correct options, expected 1')
  })

  it('rejects duplicate order steps and ambiguous match values', () => {
    expect(errors({ ...ORDER, steps: ['a', 'b', 'a'] })).toContain('has duplicate steps')
    expect(errors({ ...ORDER, distractors: [ORDER.steps[0]] })).toContain('has duplicate steps')
    expect(errors({ ...MATCH, distractors: ['Azure Cosmos DB for MongoDB'] })).toContain('a distractor is also a correct value')
    const reused = MATCH.pairs.map((p) => ({ ...p, value: 'Azure Cosmos DB for NoSQL' }))
    expect(errors({ ...MATCH, pairs: reused })).toContain('reuses a value without reuseValues')
    expect(errors({ ...MATCH, pairs: reused, reuseValues: true })).toEqual([])
  })

  it('counts points per component and case parts as separate questions', () => {
    expect(FIXTURES.map(maxPoints)).toEqual([1, 2, 3, 2, 3, 1, 5])
    expect(scoredCount(CASE)).toBe(3)
    expect(scoredCount(SINGLE)).toBe(1)
    expect(itemObjectives(CASE)).toEqual(['2.2.1', '2.2.2'])
  })
})
