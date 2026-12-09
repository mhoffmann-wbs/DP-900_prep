import { type ChangeEvent, type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { BUILT_IN_DECKS, type Deck, deckName, ownDecks } from '../flashcards/decks'
import { NEW_PER_SESSION, buildQueue, countCards } from '../flashcards/schedule'
import { LIMITS, deckFileName, exportDecks, importDeckFile } from '../flashcards/share'
import { useLang, useT } from '../i18n/lang'
import { createDeck, deleteDeck, getProgress, useProgress } from '../progress/store'
import { useCatalog } from '../i18n/catalog'

/** Saves text as a file the learner downloads. */
export function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

function DeckRow({ deck, now }: { deck: Deck; now: number }) {
  const t = useT()
  const cat = useCatalog()
  const { cards } = useProgress()
  const ids = deck.cards.map((c) => c.id)
  const counts = countCards(ids, cards, now)
  const toReview = buildQueue(ids, cards, now).length
  const deckDoc = () => {
    const p = getProgress()
    download(exportDecks(p.decks.filter((d) => d.id === deck.id), p.myCards), deckFileName(deck.name))
  }
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <div className="min-w-48 flex-1">
        <Link to={`/flashcards/deck/${deck.id}`} className="font-medium text-brand-dark hover:underline">
          {deckName(deck, t, cat)}
        </Link>
        <p className="text-sm text-slate-600">
          {t('cards.row.counts', { total: counts.total, fresh: counts.fresh, due: counts.due, learned: counts.learned })}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {toReview > 0 ? (
          <Link to={`/flashcards/review?deck=${deck.id}`} className="rounded bg-brand px-3 py-1.5 text-sm text-chalk">
            {t('cards.row.review', { count: toReview })}
          </Link>
        ) : (
          counts.total > 0 && <span className="px-1 py-1.5 text-sm text-slate-500">{t('cards.row.nothingDue')}</span>
        )}
        {deck.own && (
          <>
            <button type="button" onClick={deckDoc} className="rounded border border-slate-300 px-3 py-1.5 text-sm">
              {t('cards.row.download')}
            </button>
            <button
              type="button"
              onClick={() => window.confirm(t('cards.row.confirmDelete', { name: deck.name, count: counts.total })) && deleteDeck(deck.id)}
              className="rounded border border-slate-300 px-3 py-1.5 text-sm"
            >
              {t('cards.row.delete')}
            </button>
          </>
        )}
      </div>
    </li>
  )
}

export default function FlashcardsPage() {
  const t = useT()
  const lang = useLang()
  const progress = useProgress()
  const [now] = useState(() => Date.now())
  const [name, setName] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const builtIn = BUILT_IN_DECKS
  const own = ownDecks(progress)
  const all = [...builtIn, ...own].flatMap((d) => d.cards.map((c) => c.id))
  const toReview = buildQueue(all, progress.cards, now).length

  function addDeck(e: FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    if (progress.decks.some((d) => d.name === trimmed)) {
      setMessage({ ok: false, text: t('cards.page.duplicate', { name: trimmed }) })
      return
    }
    createDeck(trimmed)
    setName('')
    setMessage(null)
  }

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const { added, skipped, newDecks } = importDeckFile(await file.text(), Date.now(), lang)
      const parts = [t(added === 1 ? 'cards.page.added.one' : 'cards.page.added.other', { count: added })]
      if (newDecks.length) parts.push(t(newDecks.length > 1 ? 'cards.page.newDecks.other' : 'cards.page.newDecks.one', { names: newDecks.map((n) => `"${n}"`).join(', ') }))
      if (skipped) parts.push(t('cards.page.skipped', { count: skipped }))
      setMessage({ ok: true, text: `${parts.join(' ')}.` })
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : String(err) })
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('cards.page.title')}</h1>
      <p className="text-slate-700">{t('cards.page.intro', { count: NEW_PER_SESSION })}</p>
      <div className="flex flex-wrap items-center gap-3">
        {toReview > 0 ? (
          <Link to="/flashcards/review" className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            {t('cards.page.reviewAll', { count: toReview })}
          </Link>
        ) : (
          <p className="font-medium">{t('cards.page.nothingDueAll')}</p>
        )}
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold">{t('cards.page.builtIn')}</h2>
        <p className="text-sm text-slate-600">{t('cards.page.builtInIntro')}</p>
        <ul className="divide-y divide-slate-200">
          {builtIn.map((d) => (
            <DeckRow key={d.id} deck={d} now={now} />
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-semibold">{t('cards.page.myDecks')}</h2>
        <p className="text-sm text-slate-600">{t('cards.page.myDecksIntro')}</p>
        {own.length > 0 ? (
          <ul className="divide-y divide-slate-200">
            {own.map((d) => (
              <DeckRow key={d.id} deck={d} now={now} />
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">{t('cards.page.noOwn')}</p>
        )}
        <form onSubmit={addDeck} className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">{t('cards.page.newDeckName')}</span>
            <input
              value={name}
              maxLength={LIMITS.name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-64 max-w-full rounded border border-slate-300 bg-white px-2 py-1.5"
            />
          </label>
          <button type="submit" disabled={!name.trim()} className="rounded border border-brand px-3 py-1.5 text-sm text-brand-dark disabled:opacity-50">
            {t('cards.page.createDeck')}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          <label className="cursor-pointer rounded border border-slate-300 px-3 py-1.5 text-sm">
            {t('cards.page.upload')}
            <input type="file" accept="application/json,.json" onChange={upload} className="sr-only" />
          </label>
          {own.length > 1 && (
            <button
              type="button"
              onClick={() => download(exportDecks(progress.decks, progress.myCards), 'dp-900-flashcards-all.json')}
              className="rounded border border-slate-300 px-3 py-1.5 text-sm"
            >
              {t('cards.page.downloadAll')}
            </button>
          )}
        </div>
        {message && (
          <p role="status" className={message.ok ? 'text-green-700' : 'text-red-700'}>
            {message.text}
          </p>
        )}
      </section>
    </div>
  )
}
