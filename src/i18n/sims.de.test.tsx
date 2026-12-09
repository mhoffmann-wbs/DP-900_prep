// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/routes'
import { resetProgress, setLang } from '../progress/store'
import { pct } from '../sims/ui'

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

describe('Simulators in German', () => {
  it('shows the data shapes sorter in German', async () => {
    const user = userEvent.setup()
    renderAt('/explore/sims/data-shapes')
    expect(await screen.findByRole('heading', { level: 2, name: 'Sortiere die Daten von Brightspoke' })).toBeInTheDocument()
    expect(screen.getByText('Drei Kurztests')).toBeInTheDocument()
    expect(screen.getByText(/^\d+ Artefakte$/)).toBeInTheDocument()
    const first = screen.getAllByRole('group', { name: /^Art der Daten:/ })[0]!
    await user.click(within(first).getAllByRole('button')[0]!)
    expect(screen.getByRole('button', { name: 'Neu starten' })).toBeInTheDocument()
    expect(screen.getByText(/von 1 richtig/)).toBeInTheDocument()
  })

  it('shows the file formats sim in German', async () => {
    renderAt('/explore/sims/file-formats')
    expect(await screen.findByText('Auf einen Blick')).toBeInTheDocument()
    expect(screen.getByText('Für Menschen lesbar')).toBeInTheDocument()
    expect(screen.getByText('Nur lesen, was eine Frage braucht')).toBeInTheDocument()
    expect(screen.getByText('Mei Lins Frage braucht diese Spalten:')).toBeInTheDocument()
  })

  it('shows the pipeline builder in German', async () => {
    renderAt('/explore/sims/pipeline')
    expect(await screen.findByRole('button', { name: 'Pipeline prüfen' })).toBeDisabled()
    expect(screen.getByText('Wähle in allen vier Phasen eine Option.')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Deine Pipeline' })).toBeInTheDocument()
  })

  it('shows the streaming windows and normalization sims in German', async () => {
    renderAt('/explore/sims/streaming-windows')
    expect(await screen.findByText('So zählt der Stream')).toBeInTheDocument()
    expect(screen.getByText('Nächtlicher Batchjob')).toBeInTheDocument()
    cleanup()
    renderAt('/explore/sims/normalization')
    expect(await screen.findByText('Probiere drei Änderungen an diesem Entwurf aus')).toBeInTheDocument()
  })

  it('runs the OLTP and OLAP sim in German', async () => {
    const user = userEvent.setup()
    renderAt('/explore/sims/oltp-olap')
    const run = await screen.findByRole('button', { name: 'Beide ausführen' })
    await user.click(run)
    await waitFor(() => expect(screen.getByText(/^Beide Abfragen lesen alle \d+ Fahrten/)).toBeInTheDocument())
    expect(screen.getAllByText(/Tabellen?, \d+ Joins?:/).length).toBe(2)
  })

  it('formats percent with a space in German only', () => {
    expect(pct(0.72)).toBe('72%')
    expect(pct(0.725, 1, 'en')).toBe('72.5%')
    expect(pct(0.72, 0, 'de')).toBe('72 %')
    expect(pct(0.725, 1, 'de')).toBe('72,5 %')
  })
})
