import { describe, expect, it } from 'vitest'
import { applyOverlay, overlayProblems, overlayTemplate } from '../i18n/overlay'
import { ITEMS } from './bank'
import { DRILL_DECKS } from './drills'
import { CARDS } from './flashcards'
import { GLOSSARY, LEARNER_GLOSSARY, glossaryLabel } from './glossary'
import { SERVICES } from './services'

describe('German glossary', () => {
  it('has unique ids and English terms per kind', () => {
    const ids = GLOSSARY.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    const terms = GLOSSARY.map((e) => `${e.kind}:${e.en.toLowerCase()}`)
    expect(terms.filter((t, i) => terms.indexOf(t) !== i)).toEqual([])
  })

  it('never shows unsettled entries to learners', () => {
    expect(LEARNER_GLOSSARY.every((e) => e.status === 'verified' || e.status === 'decided')).toBe(true)
  })

  it('covers every product in the service catalog', () => {
    const covered = new Set(GLOSSARY.map((e) => e.id))
    const missing = SERVICES.filter((s) => !covered.has(s.id)).map((s) => s.id)
    expect(missing).toEqual([])
  })

  it('never bans a word another entry uses as its German term', () => {
    const terms = new Set(GLOSSARY.flatMap((e) => [e.de, ...e.variants]))
    const clashes = GLOSSARY.flatMap((e) => e.avoid.filter((a) => terms.has(a)).map((a) => `${e.id}: ${a}`))
    expect(clashes).toEqual([])
  })

  it('writes "both" terms as German (English)', () => {
    const cool = GLOSSARY.find((e) => e.id === 'access-tier-cool')!
    expect(glossaryLabel(cool)).toBe('kalte Zugriffsebene (cool access tier)')
  })
})

describe('overlay templates for real content', () => {
  // A template is the English text itself, so applying it must give back the item unchanged.
  const misfits = (items: { id: string }[]) =>
    items
      .filter((item) => {
        const template = overlayTemplate(item)
        return overlayProblems(item, template).length > 0 || JSON.stringify(applyOverlay(item, template).value) !== JSON.stringify(item)
      })
      .map((item) => item.id)

  it('fit every question', () => expect(misfits(ITEMS)).toEqual([]))
  it('fit every flashcard', () => expect(misfits(CARDS)).toEqual([]))
  it('fit every drill deck', () => expect(misfits(DRILL_DECKS)).toEqual([]))
})
