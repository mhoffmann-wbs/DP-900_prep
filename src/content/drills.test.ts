// Content tests over the drill decks: each file parses and is named after its
// deck, decks name real objective groups and catalog services, and card ids are
// unique.
import { describe, expect, it } from 'vitest'
import { seededRng } from '../quiz/random'
import { buildRound } from '../drills/round'
import { GROUP_BY_ID } from './blueprint'
import { DRILL_DECKS, DRILL_FILES, cardIds } from './drills'
import { type SortDeck, drillDeckSchema } from './schema'
import { SERVICE_BY_ID } from './services'

describe('drill decks', () => {
  it.each(Object.entries(DRILL_FILES))('%s.json parses and is named after its deck', (fileId, data) => {
    const parsed = drillDeckSchema.safeParse(data)
    expect(parsed.success, parsed.error?.message).toBe(true)
    expect(parsed.data?.id).toBe(fileId)
  })

  it('links decks to real objective groups', () => {
    const unknown = DRILL_DECKS.flatMap((d) => d.groups.filter((g) => !GROUP_BY_ID.has(g)).map((g) => `${d.id}: ${g}`))
    expect(unknown).toEqual([])
  })

  it('uses only catalog services', () => {
    const problems = DRILL_DECKS.flatMap((d) =>
      d.kind === 'which' ? d.cards.flatMap((c) => [c.answer, ...c.distractors].filter((id) => !SERVICE_BY_ID.has(id)).map((id) => `${c.id}: ${id}`)) : [],
    )
    expect(problems).toEqual([])
  })

  it('has unique card ids across decks, and both kinds of deck', () => {
    const ids = DRILL_DECKS.flatMap(cardIds)
    expect(ids.length).toBe(new Set(ids).size)
    expect(new Set(DRILL_DECKS.map((d) => d.kind))).toEqual(new Set(['which', 'sort']))
  })
})

describe('drill rounds', () => {
  const which = DRILL_DECKS.find((d) => d.kind === 'which')!
  const sorter = DRILL_DECKS.find((d): d is SortDeck => d.kind === 'sort' && d.buckets.length === 2)!

  it('asks about distinct cards with the answer among four choices', () => {
    const round = buildRound(which, { rand: seededRng(1) })
    expect(round).toHaveLength(10)
    expect(new Set(round.map((q) => q.id)).size).toBe(10)
    for (const q of round) {
      expect(q.choices).toHaveLength(4)
      expect(q.choices).toContain(q.answer)
    }
  })

  it('alternates the buckets of a sorter', () => {
    const round = buildRound(sorter, { rand: seededRng(2) })
    for (const b of sorter.buckets) expect(round.filter((q) => q.answer === b.id)).toHaveLength(5)
  })

  it('replays exactly the missed cards', () => {
    const only = new Set(cardIds(which).slice(0, 6))
    expect(new Set(buildRound(which, { only, rand: seededRng(3) }).map((q) => q.id))).toEqual(only)
  })
})
