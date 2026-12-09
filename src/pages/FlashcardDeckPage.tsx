import { type FormEvent, useState } from 'react'
import { Link, useParams } from 'react-router'
import { CardFace } from '../flashcards/CardFace'
import { type StudyCard, allDecks, deckName } from '../flashcards/decks'
import { LIMITS } from '../flashcards/share'
import { useT } from '../i18n/lang'
import { addCards, deleteCard, renameDeck, updateCard, useProgress } from '../progress/store'
import { useCatalog } from '../i18n/catalog'

type Fields = { front: string; back: string }

const blank: Fields = { front: '', back: '' }

const field = 'mt-1 block w-full rounded border border-slate-300 bg-white p-2'

/** Front and back of an own card. */
function CardForm({ initial, submitLabel, onSubmit, onCancel }: { initial: Fields; submitLabel: string; onSubmit: (f: Fields) => void; onCancel?: () => void }) {
  const t = useT()
  const [f, setF] = useState(initial)
  const set = (key: keyof Fields) => (e: { target: { value: string } }) => setF({ ...f, [key]: e.target.value })
  const ready = f.front.trim() && f.back.trim()
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!ready) return
    onSubmit(f)
    setF(blank)
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block">
        <span className="text-sm font-medium text-slate-700">{t('cards.deck.front')}</span>
        <textarea value={f.front} onChange={set('front')} maxLength={LIMITS.front} rows={2} className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium text-slate-700">{t('cards.deck.back')}</span>
        <textarea value={f.back} onChange={set('back')} maxLength={LIMITS.back} rows={3} className={field} />
      </label>
      <p className="text-xs text-slate-500">{t('cards.deck.hint')}</p>
      <div className="flex gap-2">
        <button type="submit" disabled={!ready} className="rounded bg-brand px-4 py-2 text-sm text-chalk disabled:opacity-50">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded border border-slate-300 px-4 py-2 text-sm">
            {t('cards.deck.cancel')}
          </button>
        )}
      </div>
    </form>
  )
}

const toFields = (c: StudyCard): Fields => ({ front: c.front, back: c.back })
const fromFields = (f: Fields) => ({ front: f.front.trim(), back: f.back.trim() })

export default function FlashcardDeckPage() {
  const t = useT()
  const cat = useCatalog()
  const { deckId = '' } = useParams()
  const progress = useProgress()
  const deck = allDecks(progress).find((d) => d.id === deckId)
  const [editing, setEditing] = useState<string | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(deck?.name ?? '')

  if (!deck) {
    return (
      <section className="space-y-3">
        <h1 className="text-2xl font-semibold">{t('cards.deck.notFound')}</h1>
        <p>
          {t('cards.deck.deleted')}{' '}
          <Link to="/flashcards" className="text-brand-dark underline">
            {t('cards.review.allDecks')}
          </Link>
        </p>
      </section>
    )
  }

  function rename(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    renameDeck(deck!.id, name.trim())
    setRenaming(false)
  }

  return (
    <section className="space-y-5">
      <div>
        <Link to="/flashcards" className="text-sm text-brand-dark underline">
          {t('cards.review.backLink')}
        </Link>
        {renaming ? (
          <form onSubmit={rename} className="mt-1 flex flex-wrap items-end gap-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">{t('cards.deck.name')}</span>
              <input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} className="mt-1 block rounded border border-slate-300 bg-white px-2 py-1.5" />
            </label>
            <button type="submit" className="rounded border border-brand px-3 py-1.5 text-sm text-brand-dark">
              {t('cards.deck.saveName')}
            </button>
          </form>
        ) : (
          <h1 className="mt-1 text-2xl font-semibold">
            {deckName(deck, t, cat)}
            {deck.own && (
              <button type="button" onClick={() => setRenaming(true)} className="ml-3 align-middle text-sm font-normal text-brand-dark underline">
                {t('cards.deck.rename')}
              </button>
            )}
          </h1>
        )}
      </div>
      {deck.cards.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link to={`/flashcards/review?deck=${deck.id}`} className="rounded bg-brand px-4 py-2 text-chalk">
            {t('cards.deck.reviewDue')}
          </Link>
          <Link to={`/flashcards/review?deck=${deck.id}&all=1`} className="rounded border border-brand px-4 py-2 text-brand-dark">
            {t('cards.deck.goAll', { count: deck.cards.length })}
          </Link>
        </div>
      )}
      {deck.own && (
        <section aria-label={t('cards.deck.addCard')} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="mb-3 font-semibold">{t('cards.deck.addCard')}</h2>
          <CardForm initial={blank} submitLabel={t('cards.deck.addCardButton')} onSubmit={(f) => addCards([{ deckId: deck.id, ...fromFields(f) }])} />
        </section>
      )}
      <ol aria-label={t('cards.deck.cards')} className="space-y-3">
        {deck.cards.map((card) => (
          <li key={card.id} className="rounded-lg border border-slate-200 bg-white p-4">
            {editing === card.id ? (
              <CardForm
                initial={toFields(card)}
                submitLabel={t('cards.deck.saveCard')}
                onSubmit={(f) => {
                  updateCard(card.id, fromFields(f))
                  setEditing(null)
                }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <>
                <CardFace card={card} revealed />
                {deck.own && (
                  <div className="mt-3 flex gap-2">
                    <button type="button" onClick={() => setEditing(card.id)} className="rounded border border-slate-300 px-3 py-1 text-sm">
                      {t('cards.deck.edit')}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.confirm(t('cards.deck.confirmDeleteCard')) && deleteCard(card.id)}
                      className="rounded border border-slate-300 px-3 py-1 text-sm"
                    >
                      {t('cards.deck.delete')}
                    </button>
                  </div>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
