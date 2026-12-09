import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkTranslation, containsTerm, mdxProblems } from './check'

describe('German translation check', () => {
  it('passes on the content as it is', () => {
    expect(checkTranslation(join(import.meta.dirname, '../content')).errors).toEqual([])
  })

  it('finds banned words only as whole words', () => {
    expect(containsTerm('Der Mieter zahlt.', 'Mieter')).toBe(true)
    expect(containsTerm('Der Vermieter zahlt.', 'Mieter')).toBe(false)
    expect(containsTerm('Datenseen und Seen', 'Datensee')).toBe(false)
    expect(containsTerm('Ein Datensee.', 'Datensee')).toBe(true)
  })

  it('holds a lesson translation to the English structure and SQL', () => {
    const en = '## Big idea\n\n### A\n\n<SqlCell sql={`SELECT 1 -- one`} />\n\n<Callout title="x">y</Callout>'
    expect(mdxProblems(en, '## Grundidee\n\n### A\n\n<SqlCell sql={`SELECT 1 -- eins`} />\n\n<Callout title="x">y</Callout>')).toEqual([])
    expect(mdxProblems(en, '## Grundidee\n\n<SqlCell sql={`SELECT 2`} />')).toEqual([
      '### subsections: 0 in German, 1 in English',
      '<Callout> boxes: 0 in German, 1 in English',
      'SQL cell 1 differs from English',
    ])
  })

  it('finds SQL cells whose error prop comes first, and keeps that prop English', () => {
    const en = '<SqlCell error="null value" sql={`INSERT INTO t VALUES (NULL)`} />'
    expect(mdxProblems(en, en)).toEqual([])
    expect(mdxProblems(en, '<SqlCell error="violates" sql={`INSERT INTO t VALUES (NULL)`} />')).toEqual(['SQL cell 1 differs from English'])
    expect(mdxProblems(en, '<SqlCell error="null value" sql={`INSERT INTO t VALUES (1)`} />')).toEqual(['SQL cell 1 differs from English'])
  })
})
