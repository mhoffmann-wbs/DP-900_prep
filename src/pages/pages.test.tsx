// @vitest-environment jsdom
// UI tests run against the real routes and the real question bank, so keep them
// independent of item order and pool size.
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { routes } from '../app/routes'
import { getProgress, resetProgress } from '../progress/store'

/** Renders the real routes at `path` and waits for the lazy page. */
async function renderAt(path: string) {
  render(<RouterProvider router={createMemoryRouter(routes, { initialEntries: [path] })} />)
  return screen.findByRole('heading', { level: 1 })
}

beforeEach(() => {
  localStorage.clear()
  resetProgress()
})

describe('pages', () => {
  it('shows the skills measured with all four domains on the home page', async () => {
    expect(await renderAt('/')).toHaveTextContent('DP-900')
    expect(screen.getByText(/Domain 2: Identify considerations for relational data on Azure/)).toBeInTheDocument()
    expect(screen.getAllByText(/^Domain \d:/)).toHaveLength(4)
    expect(screen.getByText('Describe normalization and why it is used')).toBeInTheDocument()
    expect(screen.getByText(/Not affiliated with or endorsed by Microsoft/)).toBeInTheDocument()
  })

  it('shows a not-found page for unknown paths', async () => {
    expect(await renderAt('/nope')).toHaveTextContent('Page not found')
  })

  it('lists every domain on the practice picker', async () => {
    expect(await renderAt('/practice')).toHaveTextContent('Practice')
    expect(screen.getAllByText(/^Domain \d:/)).toHaveLength(4)
  })

  it('checks a practice answer, reveals explanations and records the attempt', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/1.1-001')
    const check = screen.getByRole('button', { name: 'Check answer' })
    expect(check).toBeDisabled()
    await user.click(screen.getByRole('radio', { name: /Unstructured data/ }))
    await user.click(check)
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
    expect(screen.getByText('Explanation')).toBeInTheDocument()
    expect(getProgress().items['1.1-001']).toMatchObject({ attempts: 1, lastCorrect: true })
  })

  it('answers a yes/no set and shows partial credit', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/3.2-001')
    for (const [n, answer] of [
      [1, 'Yes'],
      [2, 'Yes'],
      [3, 'Yes'],
    ] as const)
      await user.click(within(screen.getByRole('group', { name: `Statement ${n}` })).getByRole('radio', { name: answer }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Not quite')
    expect(screen.getByText('2 of 3 points')).toBeInTheDocument()
  })

  it('completes a SQL statement with dropdowns', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/2.1-001')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Blank 1' }), 'JOIN')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Blank 2' }), 'ORDER BY')
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
  })

  it('answers a drag-and-drop item, using each value once', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/1.4-001')
    const backups = screen.getByRole('combobox', { name: /Back up/ })
    await user.selectOptions(backups, 'Database administrator')
    expect(within(screen.getByRole('combobox', { name: /pipelines/ })).getByRole('option', { name: 'Database administrator' })).toBeDisabled()
    await user.selectOptions(screen.getByRole('combobox', { name: /pipelines/ }), 'Data engineer')
    await user.selectOptions(screen.getByRole('combobox', { name: /report/ }), 'Data analyst')
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
  })

  it('builds a list from actions, leaving the distractor out', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/4.2-001')
    for (const step of [/sends a telemetry/, /eventstream ingests/, /KQL database/, /real-time dashboard/])
      await user.click(screen.getByRole('button', { name: new RegExp(`Add: .*${step.source}`) }))
    expect(screen.getByRole('button', { name: /Add: A nightly job/ })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
  })

  it('grades each part of a case study and switches its tabs', async () => {
    const user = userEvent.setup()
    await renderAt('/questions/4.1-001')
    await user.click(screen.getByRole('tab', { name: 'Requirements' }))
    expect(screen.getByRole('tabpanel')).toHaveTextContent(/without copying it/)
    const first = screen.getByRole('region', { name: /Question 1 of 3/ })
    const second = screen.getByRole('region', { name: /Question 2 of 3/ })
    const third = screen.getByRole('region', { name: /Question 3 of 3/ })
    await user.click(within(first).getByRole('radio', { name: /A lakehouse/ }))
    await user.selectOptions(within(second).getByRole('combobox', { name: 'Blank 1' }), 'shortcuts')
    for (const n of [1, 2, 3]) await user.click(within(within(third).getByRole('group', { name: `Statement ${n}` })).getByRole('radio', { name: 'Yes' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(within(first).getByText('✓ Correct')).toBeInTheDocument()
    expect(within(second).getByText('✗ Not quite')).toBeInTheDocument()
    expect(within(third).getByText(/2 of 3 points/)).toBeInTheDocument()
  })

  it('runs a mock exam to its score report', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/mock')).toHaveTextContent('Mock exam')
    await user.click(screen.getByRole('button', { name: 'Start the mock exam' }))
    expect(screen.getByLabelText('time remaining')).toBeInTheDocument()
    // Step to the review screen without answering, then submit.
    while (!screen.queryByRole('button', { name: 'Submit exam' })) await user.click(screen.getByRole('button', { name: /^(Next|Review)$/ }))
    await user.click(screen.getByRole('button', { name: 'Submit exam' }))
    expect(screen.getByText(/Estimated scaled score/)).toBeInTheDocument()
    expect(getProgress().mockResults).toHaveLength(1)
    expect(getProgress().mockResults[0]).toMatchObject({ earned: 0, scaled: 1, passed: false })
  })

  it('lists lessons by domain and shows a lesson with its sources and modules', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/learn')).toHaveTextContent('Learn')
    expect(screen.getAllByRole('heading', { level: 2, name: /^Domain \d:/ })).toHaveLength(4)
    await user.click(screen.getByRole('link', { name: /2\.1 Describe relational concepts/ }))
    expect(await screen.findByRole('heading', { level: 1, name: /2\.1 Describe relational concepts/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Key concepts' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore fundamental relational data concepts' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mark as read' }))
    expect(getProgress().lessonsRead).toEqual(['2.1'])
  })

  it('runs SQL against the seed database in the playground', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/explore/sql')).toHaveTextContent('SQL playground')
    const run = screen.getByRole('button', { name: 'Run' })
    await waitFor(() => expect(run).toBeEnabled(), { timeout: 15_000 })
    await user.click(run)
    expect(await screen.findByRole('cell', { name: 'Harbour Square' })).toBeInTheDocument()
    expect(screen.getByText('8 rows')).toBeInTheDocument()
    expect(within(screen.getByRole('complementary', { name: 'Tables' })).getByText('fact_ride')).toBeInTheDocument()
  })

  it('shows readiness by domain and the extended-kinds toggles on the progress page', async () => {
    expect(await renderAt('/progress')).toHaveTextContent('Progress')
    expect(screen.getByText('By domain')).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: /drag-and-drop, build-list and case-study/ })).toHaveLength(2)
  })
})
