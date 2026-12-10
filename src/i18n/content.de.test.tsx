// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { routes } from '../app/routes'
import { ITEMS } from '../content/bank'
import { setLang } from '../progress/store'
import { setOverlaysForTest, translatedOnly } from './content'
import { type Overlay, overlayTemplate } from './overlay'

/** A fake German overlay: every text gets a "DE " prefix, so we can see which version is on screen. */
function fakeGerman(item: { id: string }): Overlay {
  const mark = (value: unknown): unknown =>
    typeof value === 'string' ? `DE ${value}` : Array.isArray(value) ? value.map(mark) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mark(v)])) : value
  const { id, srcHash, ...text } = overlayTemplate(item)
  return { id, srcHash, ...(mark(text) as object) }
}

const dropdown = ITEMS.find((i) => i.kind === 'dropdown' && !i.code)!
const other = ITEMS.find((i) => i.kind === 'single')!

describe('German content overlays on the page', () => {
  beforeEach(() => {
    localStorage.clear()
    setOverlaysForTest('questions', [fakeGerman(dropdown)])
    setLang('de')
  })
  afterEach(() => {
    setLang('en')
    setOverlaysForTest('questions', [])
    localStorage.clear()
  })

  it('shows a translated item in German and grades German picks against the German answer', async () => {
    if (dropdown.kind !== 'dropdown') throw new Error('fixture')
    const user = userEvent.setup()
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/questions/${dropdown.id}`] })} />)
    expect(await screen.findByText(`DE ${dropdown.stem}`, { exact: false })).toBeInTheDocument()
    expect(screen.queryByText('Nur auf Englisch verfügbar')).not.toBeInTheDocument()
    for (const [n, blank] of dropdown.blanks.entries()) {
      await user.selectOptions(screen.getByRole('combobox', { name: `Lücke ${n + 1}` }), `DE ${blank.answer}`)
    }
    await user.click(screen.getByRole('button', { name: 'Antwort prüfen' }))
    expect(await screen.findByText('✓ Richtig')).toBeInTheDocument()
  })

  it('shows an untranslated item whole in English, with a note and lang="en"', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [`/questions/${other.id}`] })} />)
    const note = await screen.findByText('Nur auf Englisch verfügbar')
    expect(note.closest('article')).toHaveAttribute('lang', 'en')
    expect(screen.getByText(other.stem, { exact: false })).toBeInTheDocument()
  })

  it('keeps only translated items for a German pool, and every item in English', () => {
    expect(translatedOnly('de', 'questions', ITEMS).map((i) => i.id)).toEqual([dropdown.id])
    expect(translatedOnly('en', 'questions', ITEMS)).toBe(ITEMS)
  })
})
