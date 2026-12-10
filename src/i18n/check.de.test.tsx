// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { routes } from '../app/routes'
import { setLang } from '../progress/store'

async function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

describe('check pages in German', () => {
  beforeEach(() => {
    localStorage.clear()
    setLang('de')
  })
  afterEach(() => {
    setLang('en')
    localStorage.clear()
  })

  it('shows the question bank with German filters', async () => {
    await renderAt('/questions')
    expect(await screen.findByRole('heading', { level: 1, name: 'Fragenpool' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Filter nach Beherrschungsgrad' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Multiple Choice' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Alle Formate' })).toBeInTheDocument()
  })

  it('lists the questions in German', async () => {
    await renderAt('/questions?objective=1.1')
    expect(await screen.findByText(/Mechanikerinnen und Mechaniker bei Brightspoke fotografieren/)).toBeInTheDocument()
    expect(screen.queryByText(/Brightspoke mechanics take photos/)).not.toBeInTheDocument()
  })

  it('shows the mock exam intro with the scaled range and starts it', async () => {
    const user = userEvent.setup()
    await renderAt('/mock')
    expect(await screen.findByRole('heading', { level: 1, name: 'Probeprüfung' })).toBeInTheDocument()
    expect(screen.getByText(/skalierte Punktzahl von 1 bis 1\.000/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Probeprüfung starten' }))
    expect(await screen.findByLabelText('verbleibende Zeit')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Zur Überprüfung markieren' })).toBeInTheDocument()
  })

  it('shows the progress page', async () => {
    await renderAt('/progress')
    expect(await screen.findByRole('heading', { level: 1, name: 'Fortschritt' })).toBeInTheDocument()
    expect(screen.getByText('Gewichtete Prüfungsreife')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fortschritt exportieren' })).toBeInTheDocument()
  })
})
