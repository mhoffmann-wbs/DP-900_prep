// @vitest-environment jsdom
// UI tests run against the real routes and the real question bank, so keep them
// independent of item order and pool size.
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../app/routes'
import { DRILL_DECKS } from '../content/drills'
import { createDeck, getProgress, resetProgress } from '../progress/store'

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

  it('checks a SQL exercise, explains a miss, and records the solve', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/exercises')).toHaveTextContent('SQL exercises')
    await user.click(screen.getByRole('link', { name: 'Stations by the harbour' }))
    await screen.findByRole('heading', { level: 1, name: 'Stations by the harbour' })
    await user.click(screen.getByRole('button', { name: 'Check' }))
    const report = await screen.findByRole('region', { name: 'Check results' }, { timeout: 15_000 })
    expect(report).toHaveTextContent('Your result has 8 rows, but 3 are expected.')
    expect(getProgress().exercises['2.1-e1']).toMatchObject({ attempts: 1, solvedAt: null })

    const editor = screen.getByRole('textbox', { name: 'Your SQL' })
    await user.clear(editor)
    await user.type(editor, "SELECT name, capacity FROM stations WHERE district = 'Harbourside' ORDER BY capacity DESC")
    await user.click(screen.getByRole('button', { name: 'Check' }))
    await waitFor(() => expect(screen.getByRole('region', { name: 'Check results' })).toHaveTextContent('Correct'))
    expect(getProgress().exercises['2.1-e1']?.solvedAt).toEqual(expect.any(Number))
    expect(getProgress().exercises['2.1-e1']?.code).toMatch(/^SELECT name, capacity/)
  })

  it('sorts data in a simulator and answers a "Now you try" question', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/explore/sims')).toHaveTextContent('Concept simulators')
    await user.click(screen.getByRole('link', { name: 'Data shape sorter' }))
    await screen.findByRole('heading', { level: 1, name: 'Data shape sorter' })
    const choices = await screen.findByRole('group', { name: 'Kind of data: The daily ride export that analysts download' })
    await user.click(within(choices).getByRole('button', { name: 'Semi-structured' }))
    expect(screen.getByText(/It's structured\./)).toBeInTheDocument()
    expect(screen.getByText('CSV file')).toBeInTheDocument()
    expect(screen.getByText('0 of 1 right')).toBeInTheDocument()
    const question = screen.getByRole('listitem', { name: 'Question 1 of 3' })
    expect(within(question).getByRole('button', { name: 'Check answer' })).toBeDisabled()
  })

  it('links a lesson to its simulators', async () => {
    await renderAt('/learn/1.1')
    expect(screen.getByRole('link', { name: 'Simulator: Data shape sorter' })).toBeInTheDocument()
  })

  it('lets the browser translate lessons but not their SQL, and blocks it on interactive pages', async () => {
    await renderAt('/learn/2.1')
    expect(screen.getByRole('main')).not.toHaveAttribute('translate')
    expect(screen.getByRole('button', { name: /Mark as read/ })).toHaveAttribute('translate', 'no')
    const run = screen.getAllByRole('button', { name: 'Run' })[0]
    expect(run!.closest('[translate="no"]')).not.toBeNull()
    for (const code of document.querySelectorAll('main code')) expect(code.closest('[translate="no"]')).not.toBeNull()
    cleanup()
    await renderAt('/practice')
    expect(screen.getByRole('main')).toHaveAttribute('translate', 'no')
  })

  it('links a lesson to its SQL exercises', async () => {
    await renderAt('/learn/2.1')
    expect(screen.getByRole('link', { name: 'Stations by the harbour' })).toBeInTheDocument()
  })

  it('plays a drill round to the end and keeps the misses', async () => {
    const user = userEvent.setup()
    const deck = DRILL_DECKS.find((d) => d.kind === 'which')!
    expect(await renderAt('/explore/drills')).toHaveTextContent('Service drills')
    await user.click(screen.getByRole('link', { name: `Play a round: ${deck.title}` }))
    await screen.findByRole('heading', { level: 1, name: deck.title })
    // Always pick the first choice; with four choices some answers are wrong.
    while (!screen.queryByText(/Round complete/)) {
      await user.click(within(screen.getByRole('group', { name: 'Choices' })).getAllByRole('button')[0]!)
      expect(screen.getByRole('status')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /^(Next card|Finish)$/ }))
    }
    const stat = getProgress().drills[deck.id]
    expect(stat?.rounds).toBe(1)
    expect(getProgress().drillMisses.length).toBe(10 - Math.round((stat!.best / 100) * 10))
  })

  it('links a lesson to its drills', async () => {
    const deck = DRILL_DECKS[0]!
    await renderAt(`/learn/${deck.groups[0]}`)
    expect(screen.getByRole('link', { name: `Drill: ${deck.title}` })).toBeInTheDocument()
  })

  it('shows readiness by domain and the extended-kinds toggles on the progress page', async () => {
    expect(await renderAt('/progress')).toHaveTextContent('Progress')
    expect(screen.getByText('By domain')).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: /drag-and-drop, build-list and case-study/ })).toHaveLength(2)
  })
})

describe('flashcards', () => {
  it('reviews a deck: answer hidden until shown, ratings scheduled, misses come back', async () => {
    const user = userEvent.setup()
    await renderAt('/flashcards/review?deck=services')
    expect(screen.getByText(/^Card 1 of 10/)).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Answer' })).not.toBeInTheDocument()
    const first = document.querySelector('[data-card-id]')!.getAttribute('data-card-id')!
    await user.keyboard(' ')
    expect(screen.getByRole('region', { name: 'Answer' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Again/ }))
    expect(getProgress().cards[first]).toMatchObject({ box: 0, reviews: 1 })
    expect(screen.getByText(/^Card 2 of 11/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show answer' }))
    await user.keyboard('2')
    expect(Object.values(getProgress().cards).map((c) => c.box)).toEqual([0, 1])
  })

  it('creates a deck, adds a card, downloads and re-uploads it', async () => {
    const user = userEvent.setup()
    const deckId = createDeck('Storage tiers')
    await renderAt(`/flashcards/deck/${deckId}`)
    await user.type(screen.getByRole('textbox', { name: 'Front (the question)' }), 'Which tier keeps data offline?')
    await user.type(screen.getByRole('textbox', { name: 'Back (the answer)' }), 'Archive: rehydrate before reading.')
    await user.click(screen.getByRole('button', { name: 'Add card' }))
    expect(getProgress().myCards).toMatchObject([{ deckId, front: 'Which tier keeps data offline?' }])
    expect(within(screen.getByRole('list', { name: 'Cards' })).getByText('Archive: rehydrate before reading.')).toBeInTheDocument()

    cleanup()
    const blobs: Blob[] = []
    const createObjectURL = vi.fn<(b: Blob) => string>((b) => (blobs.push(b), 'blob:x'))
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn<() => void>() })
    await renderAt('/flashcards')
    await user.click(screen.getByRole('button', { name: 'Download' }))
    const file = await blobs[0]!.text()
    expect(JSON.parse(file).decks[0]).toMatchObject({ name: 'Storage tiers', cards: [{ front: 'Which tier keeps data offline?' }] })

    await user.upload(screen.getByLabelText('Upload a deck file'), new File([file], 'tiers.json', { type: 'application/json' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Added 0 cards (1 you already had were skipped).')
    await user.upload(screen.getByLabelText('Upload a deck file'), new File(['{"app":"x"}'], 'bad.json', { type: 'application/json' }))
    expect(await screen.findByRole('status')).toHaveTextContent("isn't a DP-900 Prep flashcard file")
  })

  it('links a lesson to its flashcards', async () => {
    await renderAt('/learn/3.1')
    expect(screen.getByRole('link', { name: /^Flashcards for this objective/ })).toHaveAttribute('href', '/flashcards/review?objective=3.1')
  })
})

describe('guides and walkthroughs', () => {
  it('renders both guides with the exam facts and their sources', async () => {
    expect(await renderAt('/guides/exam-day')).toHaveTextContent('Exam day')
    expect(screen.getByText(/Expect 40 to 60/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'cheat sheet' })[0]).toHaveAttribute('href', '/guides/cheat-sheet')
    cleanup()
    expect(await renderAt('/guides/cheat-sheet')).toHaveTextContent('Cheat sheet')
    expect(screen.getByRole('heading', { name: 'Sources' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lesson 3.1' })).toHaveAttribute('href', '/learn/3.1')
  })

  it('lists the walkthroughs and keeps a ticked checklist step', async () => {
    const user = userEvent.setup()
    expect(await renderAt('/explore/walkthroughs')).toHaveTextContent('Azure and Fabric walkthroughs')
    await user.click(screen.getByRole('link', { name: 'Create an Azure SQL Database and query it' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Create an Azure SQL Database and query it' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Teardown' })).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: /Delete the resource group/ }))
    expect(getProgress().walkthroughs['azure-sql']).toEqual([7])
    expect(screen.getByText('(1 of 8)')).toHaveAttribute('translate', 'no')
    cleanup()
    await renderAt('/learn/2.2')
    expect(screen.getByRole('link', { name: 'Walkthrough: Create an Azure SQL Database and query it' })).toHaveAttribute(
      'href',
      '/explore/walkthroughs/azure-sql',
    )
  })

  it('switches to German, shows the translation note and keeps the choice', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    expect(screen.queryByRole('note', { name: 'Hinweis zur deutschen Fassung' })).not.toBeInTheDocument()
    // Phones and desktops each get a switch; jsdom renders both.
    await user.click(screen.getAllByRole('button', { name: 'Deutsch' })[0]!)
    expect(getProgress().lang).toBe('de')
    expect(document.documentElement.lang).toBe('de')
    expect(screen.getAllByRole('button', { name: 'Deutsch' })[0]).toHaveAttribute('aria-pressed', 'true')
    const nav = screen.getByRole('navigation', { name: 'Hauptmenü' })
    expect(within(nav).getByRole('link', { name: 'Glossar' })).toHaveAttribute('href', '/glossary')
    const note = screen.getByRole('note', { name: 'Hinweis zur deutschen Fassung' })
    expect(within(note).getByRole('link', { name: 'Glossar' })).toHaveAttribute('href', '/glossary')
    await user.click(within(note).getByRole('button', { name: 'Verstanden' }))
    expect(screen.queryByRole('note', { name: 'Hinweis zur deutschen Fassung' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hinweis zur deutschen Fassung' }))
    expect(screen.getByRole('note', { name: 'Hinweis zur deutschen Fassung' })).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: 'English' })[0]!)
    expect(within(screen.getByRole('navigation', { name: 'Main' })).queryByRole('link', { name: /Glossar|glossary/ })).not.toBeInTheDocument()
    expect(screen.getByText(/Not affiliated with or endorsed by Microsoft/)).toBeInTheDocument()
  })

  it('takes the language from ?lang=de', async () => {
    await renderAt('/?lang=de')
    await waitFor(() => expect(getProgress().lang).toBe('de'))
    expect(screen.getByText(/Nicht mit Microsoft verbunden/)).toBeInTheDocument()
  })

  it('lists the glossary with sources, the own-translation marker and a search', async () => {
    const user = userEvent.setup()
    await renderAt('/glossary?lang=de')
    expect(await screen.findByRole('heading', { level: 1, name: 'Glossar der Prüfungsbegriffe' })).toBeInTheDocument()
    const sqlDb = screen.getAllByRole('row').find((row) => within(row).queryByText('Azure SQL-Datenbank', { exact: true }))!
    expect(within(sqlDb).getByRole('link', { name: 'Quelle 1' })).toHaveAttribute('href', expect.stringMatching(/^https:\/\/learn\.microsoft\.com\/de-de\//))
    await user.type(screen.getByRole('searchbox', { name: 'Suche' }), 'cool')
    const cool = screen.getByRole('row', { name: /kalte Zugriffsebene/ })
    expect(within(cool).getByText('cool access tier')).toBeInTheDocument()
    await user.clear(screen.getByRole('searchbox', { name: 'Suche' }))
    await user.type(screen.getByRole('searchbox', { name: 'Suche' }), 'Select TWO')
    expect(within(screen.getByRole('row', { name: /Wähle ZWEI aus/ })).getByText('(eigene Übersetzung)')).toBeInTheDocument()
  })
})
