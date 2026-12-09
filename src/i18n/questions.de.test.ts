// The German question set must pass the same anti-giveaway checks as the English one.
// Translation can't move a key or a letter, but it can make the key the longest option,
// add an option letter to an explanation, or make two items read the same.
import { describe, expect, it } from 'vitest'
import { ITEMS } from '../content/bank'
import { duplicateStems, keyIsLongest, letterReferences } from '../content/quality'
import { localize } from './content'

const GERMAN = ITEMS.map((item) => localize('de', 'questions', item)).filter((r) => r.translated).map((r) => r.value)

describe('German questions', () => {
  it('keep the key the longest option in 15–40% of single-select questions', () => expect(keyIsLongest(GERMAN)).toEqual([]))
  it('cite no option letters', () => expect(letterReferences(GERMAN)).toEqual([]))
  it('have no duplicates', () => expect(duplicateStems(GERMAN)).toEqual([]))
})
