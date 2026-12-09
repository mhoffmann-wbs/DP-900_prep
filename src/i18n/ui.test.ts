import { describe, expect, it } from 'vitest'
import { GLOSSARY } from '../content/glossary'
import { containsTerm } from './check'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { formatNumber, interpolate } from './lang'
import { MODULES, de, en } from './ui'

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

describe('UI strings', () => {
  it('has no key in two modules (a later module would silently win)', () => {
    const seen = new Map<string, string>()
    const clashes: string[] = []
    for (const [name, mod] of Object.entries(MODULES)) {
      for (const key of Object.keys(mod.en)) {
        if (seen.has(key)) clashes.push(`${key}: ${seen.get(key)} and ${name}`)
        seen.set(key, name)
      }
    }
    expect(clashes).toEqual([])
  })

  it('prefixes every area key with its module name', () => {
    const wrong = Object.entries(MODULES)
      .filter(([name]) => name !== 'core')
      .flatMap(([name, mod]) => Object.keys(mod.en).filter((key) => !key.startsWith(`${name}.`)))
    expect(wrong).toEqual([])
  })

  it('uses the same placeholders in German and English', () => {
    const wrong = Object.keys(en).filter(
      (key) => placeholders(en[key as keyof typeof en]).join() !== placeholders(de[key as keyof typeof de]).join(),
    )
    expect(wrong).toEqual([])
  })

  it('uses no word the glossary bans', () => {
    const hits = Object.entries(de).flatMap(([key, text]) =>
      GLOSSARY.flatMap((entry) => entry.avoid.filter((bad) => containsTerm(text, bad)).map((bad) => `${key}: ${bad} (use ${entry.de})`)),
    )
    expect(hits).toEqual([])
  })

  it('writes "both" terms as German (English)', () => {
    // "Karte" is also the everyday word for a flashcard; as a Power BI visual it only appears in the visual simulator.
    const homonyms = new Map([['Karte', 'sims.visual.']])
    const both = GLOSSARY.filter((entry) => entry.rule === 'both' && entry.de.toLowerCase() !== entry.en.toLowerCase())
    const missing = Object.entries(de).flatMap(([key, text]) =>
      both
        .filter((entry) => !homonyms.has(entry.de) || key.startsWith(homonyms.get(entry.de)!))
        .filter((entry) => containsTerm(text, entry.de) && !text.toLowerCase().includes(`(${entry.en.toLowerCase()}`))
        .map((entry) => `${key}: ${entry.de} needs (${entry.en})`),
    )
    expect(missing).toEqual([])
  })

  it('addresses the learner as du, never Sie', () => {
    const formal = Object.entries(de).filter(([, text]) => /\b(Ihnen|Ihre[mnrs]?|Ihr)\b|[^.!?:]\s+Sie\b/.test(text)).map(([key]) => key)
    expect(formal).toEqual([])
  })
})

describe('formatNumber', () => {
  it('formats in the learner’s language', () => {
    expect(formatNumber('en', 1000)).toBe('1,000')
    expect(formatNumber('de', 1000)).toBe('1.000')
    expect(formatNumber('de', 19.9, { minimumFractionDigits: 2 })).toBe('19,90')
  })
})

describe('interpolate', () => {
  it('puts nodes into the sentence where the language wants them', () => {
    const link = createElement('a', { href: '#g' }, 'Glossar')
    expect(renderToStaticMarkup(createElement('p', null, interpolate('Alle Begriffe im {link}.', { link })))).toBe(
      '<p>Alle Begriffe im <a href="#g">Glossar</a>.</p>',
    )
    expect(renderToStaticMarkup(createElement('p', null, interpolate('{missing} stays', {})))).toBe('<p>{missing} stays</p>')
  })
})
