// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/routes'
import { describeProblem } from '../exercises/check'
import { setLang, resetProgress } from '../progress/store'

beforeEach(() => {
  localStorage.clear()
  resetProgress()
  setLang('de')
})
afterEach(() => {
  cleanup()
  setLang('en')
})

const renderAt = (path: string) => render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)

describe('SQL area in German', () => {
  it('shows the playground in German and runs a statement', async () => {
    const user = userEvent.setup()
    renderAt('/explore/sql')
    expect(await screen.findByRole('heading', { level: 1, name: 'SQL-Spielwiese' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Datenbank zurücksetzen' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Beispiele' })).toBeInTheDocument()
    const run = screen.getByRole('button', { name: 'Ausführen' })
    await waitFor(() => expect(run).toBeEnabled())
    await user.click(run)
    expect(await screen.findByText(/^\d+ Zeilen?$/)).toBeInTheDocument()
  })

  it('lists exercises and grades one with German feedback', async () => {
    const user = userEvent.setup()
    renderAt('/exercises/2.1-e1')
    expect(await screen.findByRole('button', { name: 'Prüfen' })).toBeInTheDocument()
    expect(screen.getByText('Hängst du fest?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Prüfen' }))
    await waitFor(() => expect(screen.getByRole('region', { name: 'Prüfergebnis' })).toBeInTheDocument())
    expect(screen.getByText('Noch nicht.')).toBeInTheDocument()
  })

  it('shows the exercise index and simulator list in German', async () => {
    renderAt('/exercises')
    expect(await screen.findByRole('heading', { level: 1, name: 'SQL-Übungen' })).toBeInTheDocument()
    cleanup()
    renderAt('/explore/sims')
    expect(await screen.findByRole('heading', { level: 1, name: 'Konzept-Simulatoren' })).toBeInTheDocument()
  })

  it('describes check problems in both languages', () => {
    const p = { kind: 'rowCount', change: false, actual: 8, expected: 1 } as const
    expect(describeProblem('en', p)).toBe('Your result has 8 rows, but 1 is expected.')
    expect(describeProblem('de', p)).toBe('Dein Ergebnis hat 8 Zeilen, aber erwartet wird 1.')
  })
})
