import { describe, expect, it } from 'vitest'
import { DRILL_DECKS } from '../content/drills'
import { FIXTURES } from '../test/fixtures'
import { applyOverlay, overlayProblems, overlayTemplate, textHash, type Overlay } from './overlay'

const single = {
  id: '2.1-900',
  groupId: '2.1',
  kind: 'single',
  objectives: ['2.1.1'],
  stem: 'Which key identifies each row?',
  options: [
    { text: 'Primary key', correct: true, rationale: 'It is unique.' },
    { text: 'Foreign key', correct: false, rationale: 'It points elsewhere.' },
  ],
  explanation: 'A primary key identifies a row.',
  services: ['azure-sql-database'],
}

const dropdown = {
  id: '2.1-901',
  kind: 'dropdown',
  stem: 'Complete the sentence.',
  template: 'A {{1}} links two tables.',
  blanks: [{ options: ['view', 'foreign key', 'index'], answer: 'foreign key' }],
  explanation: 'Foreign keys link tables.',
}

const german = (over: Partial<Overlay> & { id: string }, base: unknown): Overlay => ({ srcHash: textHash(base), ...over })

describe('overlays', () => {
  it('replaces text and keeps keys, ids and services', () => {
    const result = applyOverlay(
      single,
      german(
        {
          id: single.id,
          stem: 'Welcher Schlüssel identifiziert jede Zeile?',
          options: [
            { text: 'Primärschlüssel', rationale: 'Er ist eindeutig.' },
            { text: 'Fremdschlüssel', rationale: 'Er verweist woanders hin.' },
          ],
          explanation: 'Ein Primärschlüssel identifiziert eine Zeile.',
        },
        single,
      ),
    )
    expect(result.status).toBe('translated')
    expect(result.value.options.map((o) => [o.text, o.correct])).toEqual([
      ['Primärschlüssel', true],
      ['Fremdschlüssel', false],
    ])
    expect(result.value.services).toEqual(['azure-sql-database'])
    expect(result.value.objectives).toEqual(['2.1.1'])
  })

  it('moves a drop-down answer to its translated option', () => {
    const result = applyOverlay(
      dropdown,
      german(
        { id: dropdown.id, template: 'Ein {{1}} verbindet zwei Tabellen.', blanks: [{ options: ['Ansicht', 'Fremdschlüssel', 'Index'] }] },
        dropdown,
      ),
    )
    expect(result.status).toBe('translated')
    expect(result.value.blanks[0]?.answer).toBe('Fremdschlüssel')
  })

  it('refuses to change protected fields, lists of another length, or SQL drop-downs', () => {
    expect(overlayProblems(single, german({ id: single.id, services: ['x'] } as unknown as Overlay, single))).toEqual([
      'services may not be translated',
    ])
    expect(overlayProblems(single, german({ id: single.id, options: [{ text: 'A' }] }, single))[0]).toMatch(/has 1 entries, English has 2/)
    const code = { ...dropdown, code: true }
    expect(overlayProblems(code, german({ id: code.id, template: 'SELECT' }, code))).toEqual(['template may not be translated'])
    expect(overlayProblems(single, german({ id: single.id, stem: '  ' }, single))).toEqual(['stem must be non-empty text'])
  })

  it('falls back to the whole English item when the overlay is missing, invalid or stale', () => {
    expect(applyOverlay(single, undefined)).toMatchObject({ status: 'missing', value: single })
    const stale = { id: single.id, srcHash: 'deadbeef', stem: 'Alt' }
    expect(applyOverlay(single, stale)).toMatchObject({ status: 'stale', value: single })
    expect(applyOverlay(single, german({ id: single.id, stem: 7 } as unknown as Overlay, single)).status).toBe('invalid')
  })

  it('hashes only translatable text', () => {
    expect(textHash({ ...single, services: ['other'], objectives: ['2.1.2'] })).toBe(textHash(single))
    expect(textHash({ ...single, stem: 'Changed?' })).not.toBe(textHash(single))
  })

  it('builds a template every fixture accepts unchanged', () => {
    for (const item of Object.values(FIXTURES)) {
      const template = overlayTemplate(item)
      expect(overlayProblems(item, template), item.id).toEqual([])
      expect(applyOverlay(item, template)).toEqual({ status: 'translated', value: item })
    }
  })

  it('never offers ids for translation: drill distractors and sorter buckets stay service and bucket ids', () => {
    const offered = DRILL_DECKS.filter((deck) => /"(distractors|answer|bucket)"/.test(JSON.stringify(overlayTemplate(deck)))).map((d) => d.id)
    expect(offered).toEqual([])
  })

  it('protects services, needs, access and existing as ids, but translates them when they hold labelled objects', () => {
    const item = {
      id: 'x',
      services: ['azure-sql-database'],
      params: { services: [{ id: 'blob', name: 'Blob storage' }], needs: [{ id: 'pool', label: 'Several databases' }], existing: 'none' },
    }
    expect(overlayTemplate(item)).toEqual({
      id: 'x',
      srcHash: textHash(item),
      params: { services: [{ name: 'Blob storage' }], needs: [{ label: 'Several databases' }] },
    })
  })
})
