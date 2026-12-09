import { describe, expect, it } from 'vitest'
import { isTranslatable } from './Layout'

describe('isTranslatable', () => {
  it('allows the pages whose text stays put', () => {
    for (const path of ['/', '/learn', '/learn/2.1', '/guides/cheat-sheet', '/explore', '/explore/walkthroughs', '/explore/walkthroughs/storage']) {
      expect(isTranslatable(path), path).toBe(true)
    }
  })

  it('blocks interactive pages and anything new', () => {
    for (const path of ['/practice', '/questions/2.1-001', '/mock', '/progress', '/flashcards', '/explore/sql', '/explore/sims/data-shapes', '/explore/drills', '/exercises', '/learner', '/nope']) {
      expect(isTranslatable(path), path).toBe(false)
    }
  })
})
