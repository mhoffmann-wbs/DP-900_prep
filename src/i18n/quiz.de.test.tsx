// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/routes'
import { setLang, resetProgress } from '../progress/store'
import { freshResponse } from '../quiz/answer'
import { ItemView } from '../quiz/ItemView'
import { CASE, DROPDOWN, MATCH, MULTI, ORDER, YESNO } from '../test/fixtures'

beforeEach(() => {
  localStorage.clear()
  resetProgress()
  setLang('de')
})
afterEach(() => {
  cleanup()
  setLang('en')
})

describe('quiz in German', () => {
  it('shows the practice picker in German', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/practice'] })} />)
    expect(await screen.findByRole('heading', { level: 1, name: 'Üben' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Am wenigsten beherrscht' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Fragensammlung' })).toBeInTheDocument()
    expect(screen.getAllByText(/^Funktionale Gruppe \d:/)).toHaveLength(4)
  })

  it('runs a practice session in German', async () => {
    render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: ['/practice?objective=1.1'] })} />)
    expect(await screen.findByRole('heading', { level: 1, name: /^Ziel 1\.1:/ })).toBeInTheDocument()
    expect(screen.getByText(/^Frage 1 von \d+/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Antwort prüfen' })).toBeDisabled()
  })

  it('renders the item kinds in German', () => {
    const view = (item: Parameters<typeof freshResponse>[0], revealed = false) =>
      render(
        <MemoryRouter>
          <ItemView item={item} response={freshResponse(item)} onChange={() => {}} revealed={revealed} />
        </MemoryRouter>,
      )
    view(MULTI)
    expect(screen.getByText('Wähle ZWEI aus.')).toBeInTheDocument()
    cleanup()
    view(YESNO)
    expect(screen.getByRole('group', { name: 'Aussage 1' })).toBeInTheDocument()
    expect(screen.getAllByText('Ja').length).toBeGreaterThan(0)
    cleanup()
    view(DROPDOWN)
    expect(screen.getByRole('combobox', { name: 'Lücke 1' })).toBeInTheDocument()
    cleanup()
    view(MATCH)
    expect(screen.getAllByRole('option', { name: 'Auswählen…' }).length).toBeGreaterThan(0)
    cleanup()
    view(ORDER, true)
    expect(screen.getByText('Richtige Reihenfolge:')).toBeInTheDocument()
    cleanup()
    view(CASE)
    expect(screen.getByRole('tablist', { name: 'Fallstudie' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /^Frage 1 von \d+$/ })).toBeInTheDocument()
  })
})
