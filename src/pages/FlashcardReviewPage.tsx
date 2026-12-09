import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { CardFace } from '../flashcards/CardFace'
import { allDecks, cardsFor, deckName } from '../flashcards/decks'
import { type Rating, buildQueue, intervalLabel, rate } from '../flashcards/schedule'
import { useLang, useT } from '../i18n/lang'
import { getProgress, recordCardReview, useProgress } from '../progress/store'
import { ShortcutHint } from '../quiz/ShortcutHint'
import { useShortcuts } from '../quiz/shortcuts'
import { useCatalog } from '../i18n/catalog'

const RATINGS = [
  { rating: 'again', label: 'cards.rating.again', key: '1', style: 'border-red-300 bg-red-50' },
  { rating: 'good', label: 'cards.rating.good', key: '2', style: 'border-brand bg-brand text-chalk' },
  { rating: 'easy', label: 'cards.rating.easy', key: '3', style: 'border-green-300 bg-green-50' },
] as const

export default function FlashcardReviewPage() {
  const t = useT()
  const cat = useCatalog()
  const lang = useLang()
  const [params] = useSearchParams()
  const query = { deck: params.get('deck'), objective: params.get('objective') }
  const everything = params.get('all') === '1'
  const progress = useProgress()
  // The session's cards are fixed when it starts; ratings during it don't reshuffle them.
  const [session] = useState(() => {
    const p = getProgress()
    const cards = cardsFor(query, p)
    // A lesson's link goes through all of the objective's cards, due or not.
    const queue = buildQueue(
      cards.map((c) => c.id),
      p.cards,
      Date.now(),
      { everything: everything || Boolean(query.objective) },
    )
    return { cards: new Map(cards.map((c) => [c.id, c])), queue, total: cards.length }
  })
  const [queue, setQueue] = useState(session.queue)
  const [pos, setPos] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [tally, setTally] = useState<Record<Rating, number>>({ again: 0, good: 0, easy: 0 })

  const title = query.objective
    ? `${query.objective} ${cat.title(query.objective) ?? ''}`
    : query.deck
      ? (() => {
          const found = allDecks(progress).find((d) => d.id === query.deck)
          return found ? deckName(found, t, cat) : t('cards.review.notFound')
        })()
      : t('cards.review.allDecks')
  const id = queue[pos]
  const card = id ? session.cards.get(id) : undefined
  const stat = id ? progress.cards[id] : undefined

  function grade(rating: Rating) {
    if (!id || !revealed) return
    recordCardReview(id, rate(stat, rating, Date.now()))
    setTally((tl) => ({ ...tl, [rating]: tl[rating] + 1 }))
    // A missed card comes back at the end of this session.
    if (rating === 'again') setQueue((q) => [...q, id])
    setPos((p) => p + 1)
    setRevealed(false)
  }

  useShortcuts(
    {
      ' ': () => setRevealed(true),
      Enter: () => setRevealed(true),
      '1': () => grade('again'),
      '2': () => grade('good'),
      '3': () => grade('easy'),
    },
    Boolean(card),
  )

  const header = (
    <div>
      <Link to="/flashcards" className="text-sm text-brand-dark underline">
        {t('cards.review.backLink')}
      </Link>
      <h1 className="mt-1 text-2xl font-semibold">{t('cards.review.title', { title })}</h1>
    </div>
  )

  if (session.queue.length === 0) {
    const allLink = `/flashcards/review?${new URLSearchParams({ ...(query.deck ? { deck: query.deck } : {}), all: '1' })}`
    return (
      <section className="space-y-4">
        {header}
        {session.total === 0 ? (
          <p>{t('cards.review.noCards')}</p>
        ) : (
          <>
            <p>{t('cards.review.nothingDue')}</p>
            <Link to={allLink} className="inline-block rounded border border-brand px-4 py-2 text-brand-dark">
              {t('cards.review.goAll', { count: session.total })}
            </Link>
          </>
        )}
      </section>
    )
  }

  if (!card) {
    const reviewed = tally.again + tally.good + tally.easy
    return (
      <section className="space-y-4">
        {header}
        <h2 className="text-xl font-semibold">{t('cards.review.done')}</h2>
        <p>
          {t(session.queue.length === 1 ? 'cards.review.summary.one' : 'cards.review.summary.other', {
            count: session.queue.length,
            reviewed,
            good: tally.good,
            easy: tally.easy,
            again: tally.again,
          })}
        </p>
        <Link to="/flashcards" className="inline-block rounded bg-brand px-4 py-2 text-chalk">
          {t('cards.review.backToDecks')}
        </Link>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      {header}
      <p className="text-sm text-slate-600">
        {t('cards.review.position', { pos: pos + 1, total: queue.length })}
        {!stat && t('cards.review.new')}
        {card.groupId && t('cards.review.objective', { id: card.groupId })}
      </p>
      <article data-card-id={card.id} className="rounded-lg border border-slate-200 bg-white p-5">
        <CardFace card={card} revealed={revealed} />
      </article>
      {!revealed ? (
        <button type="button" onClick={() => setRevealed(true)} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
          {t('cards.review.show')}
        </button>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-slate-700">{t('cards.review.how')}</p>
          <div className="flex flex-wrap gap-2">
            {RATINGS.map(({ rating, label, style }) => (
              <button key={rating} type="button" onClick={() => grade(rating)} className={`rounded border px-4 py-2 ${style}`}>
                {t(label)} <span className="text-sm opacity-80">({intervalLabel(stat, rating, lang)})</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <ShortcutHint
        items={[
          [t('cards.key.space'), t('cards.key.showAnswer')],
          ['1', t('cards.key.again')],
          ['2', t('cards.key.good')],
          ['3', t('cards.key.easy')],
        ]}
      />
    </section>
  )
}
