// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { RouteError, classifyError } from './RouteError'

function domError(message: string) {
  return new DOMException(message, 'NotFoundError')
}

describe('classifyError', () => {
  const plain = document.createElement('html')

  it('spots DOM edits by translation, whatever the browser language', () => {
    expect(classifyError(domError("Failed to execute 'insertBefore' on 'Node': …"), plain)).toBe('page-modified')
    expect(classifyError(domError("Fehler beim Ausführen von 'removeChild' für 'Node': …"), plain)).toBe('page-modified')
  })

  it('spots a page translated by Google Translate from the html class', () => {
    const translated = document.createElement('html')
    translated.className = 'translated-ltr'
    expect(classifyError(new Error('anything'), translated)).toBe('page-modified')
  })

  it('spots a lazy chunk missing after a deploy', () => {
    expect(classifyError(new TypeError('Failed to fetch dynamically imported module: …/PracticePage-abc.js'), plain)).toBe('stale-build')
  })

  it('falls back to other', () => {
    expect(classifyError(new Error('boom'), plain)).toBe('other')
    expect(classifyError('boom', plain)).toBe('other')
  })
})

describe('RouteError', () => {
  function renderThrowing(error: unknown) {
    function Boom(): never {
      throw error
    }
    const router = createMemoryRouter([{ path: '/', element: <Boom />, errorElement: <RouteError /> }])
    render(<RouterProvider router={router} />)
  }

  it('tells the learner to turn off translation', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderThrowing(domError("Failed to execute 'insertBefore' on 'Node'"))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Something went wrong')
    expect(screen.getByText(/Never translate this site/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument()
    expect(screen.getByText(/NotFoundError: Failed to execute 'insertBefore'/)).toBeInTheDocument()
  })

  it('shows a generic message otherwise', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    renderThrowing(new Error('boom'))
    expect(await screen.findByText(/Reloading usually helps/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toBeInTheDocument()
  })
})
