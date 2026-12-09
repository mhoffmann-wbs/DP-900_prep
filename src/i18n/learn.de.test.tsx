// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { RouteError } from '../app/RouteError'
import ExplorePage from '../pages/ExplorePage'
import HomePage from '../pages/HomePage'
import LearnPage from '../pages/LearnPage'
import WalkthroughPage from '../pages/WalkthroughPage'
import { setLang } from '../progress/store'

function renderAt(path: string, routes: { path: string; element: React.ReactNode; errorElement?: React.ReactNode }[]) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
}

afterEach(() => setLang('en'))

describe('learn area in German', () => {
  it('shows the home page', () => {
    setLang('de')
    renderAt('/', [{ path: '/', element: <HomePage /> }])
    expect(screen.getByRole('heading', { level: 2, name: 'Die gemessenen Fähigkeiten' })).toBeInTheDocument()
    expect(screen.getAllByText(/Funktionale Gruppe 1:/).length).toBeGreaterThan(0)
  })

  it('shows the explore hub', () => {
    setLang('de')
    renderAt('/explore', [{ path: '/explore', element: <ExplorePage /> }])
    expect(screen.getByRole('heading', { level: 1, name: 'Entdecken' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'SQL-Spielwiese' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Dienst-Drills' })).toBeInTheDocument()
  })

  it('shows the lesson index and a lesson', async () => {
    setLang('de')
    renderAt('/learn/2.1', [{ path: '/learn/:groupId', element: <LearnPage /> }])
    expect(await screen.findByRole('button', { name: /Als gelesen markieren/ })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Lektionsnavigation' })).toBeInTheDocument()
    // Blueprint text and module links come from the German catalog.
    expect(screen.getByText('Normalisierung beschreiben und erklären, warum sie verwendet wird')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Grundlegende Konzepte relationaler Daten' })).toHaveAttribute('href', expect.stringContaining('/de-de/'))
  })

  it('shows the walkthrough list', () => {
    setLang('de')
    renderAt('/explore/walkthroughs', [{ path: '/explore/walkthroughs', element: <WalkthroughPage /> }])
    expect(screen.getByRole('heading', { level: 1, name: 'Anleitungen für Azure und Fabric' })).toBeInTheDocument()
  })

  it('shows the error page', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setLang('de')
    function Boom(): never {
      throw new Error('boom')
    }
    renderAt('/', [{ path: '/', element: <Boom />, errorElement: <RouteError /> }])
    expect(await screen.findByRole('heading', { level: 1, name: 'Etwas ist schiefgelaufen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Seite neu laden' })).toBeInTheDocument()
  })
})
