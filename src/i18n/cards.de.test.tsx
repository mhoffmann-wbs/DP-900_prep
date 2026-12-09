// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/routes'
import { resetProgress, setLang } from '../progress/store'

async function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  return screen.findByRole('heading', { level: 1 })
}

beforeEach(() => {
  localStorage.clear()
  resetProgress()
  setLang('de')
})

afterEach(() => {
  cleanup()
  setLang('en')
})

describe('flashcards and drills in German', () => {
  it('shows the flashcards page', async () => {
    expect(await renderAt('/flashcards')).toHaveTextContent('Karteikarten')
    expect(screen.getByRole('heading', { level: 2, name: 'Eingebaute Stapel' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Alle Stapel wiederholen/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Azure- und Microsoft-Dienste' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Stapel erstellen' })).toBeInTheDocument()
  })

  it('shows a review session', async () => {
    expect(await renderAt('/flashcards/review?deck=services')).toHaveTextContent('Karteikarten: Azure- und Microsoft-Dienste')
    expect(screen.getByRole('button', { name: 'Antwort zeigen' })).toBeInTheDocument()
    expect(screen.getByText(/^Wofür ist .* gedacht\?$/)).toBeInTheDocument()
  })

  it('shows the drills list and a round', async () => {
    expect(await renderAt('/explore/drills')).toHaveTextContent('Dienst-Drills')
    expect(screen.getAllByText('Noch nicht gespielt').length).toBeGreaterThan(0)
    cleanup()
    await renderAt('/explore/drills/relational-services')
    expect(await screen.findByRole('group', { name: 'Auswahl' })).toBeInTheDocument()
  })
})
