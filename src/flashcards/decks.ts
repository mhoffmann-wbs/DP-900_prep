// Built-in, service and own flashcards behind one shape. Built-in cards form one
// deck per domain; the service deck is generated from the catalog (every
// product with its one-liner); own decks come from progress.
import { DOMAINS, DOMAIN_BY_ID } from '../content/blueprint'
import { CARDS } from '../content/flashcards'
import { SERVICES, SERVICE_BY_ID, type Service } from '../content/services'
import type { Catalog } from '../i18n/catalog'
import type { Progress, UserCard } from '../progress/store'
import type { UiKey } from '../i18n/ui'

export interface StudyCard {
  id: string
  front: string
  back: string
  /** Built-in cards only. */
  groupId: string | null
  /** Service deck only: lets the card face build the question in the learner's language. */
}

export interface Deck {
  /** "d1"…"d4" for domains, "services", or an own deck's id. */
  id: string
  name: string
  own: boolean
  cards: StudyCard[]
}

type Settings = Pick<Progress, 'decks' | 'myCards'>

export const BUILT_IN_CARDS: StudyCard[] = CARDS.map((c) => ({ id: c.id, front: c.front, back: c.back, groupId: c.id.split('-')[0]! }))

/** The answer side of a service card. */
export const serviceBack = (s: Service) => (s.status ? `${s.oneLiner} ${s.status.text}` : s.oneLiner)

/** Ids are `svc-<serviceId>`, so they stay stable while the catalog keeps its ids. */
export const SERVICE_CARDS: StudyCard[] = SERVICES.map((s) => ({
  id: `svc-${s.id}`,
  front: `What is ${s.name} for?`,
  back: serviceBack(s),
  groupId: null,
}))

export const fromOwn = (c: UserCard): StudyCard => ({ id: c.id, front: c.front, back: c.back, groupId: null })

export const BUILT_IN_DECKS: Deck[] = [
  ...DOMAINS.map((d) => ({
    id: `d${d.id}`,
    name: `${d.id}. ${d.title}`,
    own: false,
    cards: BUILT_IN_CARDS.filter((c) => c.groupId!.startsWith(`${d.id}.`)),
  })).filter((d) => d.cards.length > 0),
  { id: 'services', name: 'Azure and Microsoft services', own: false, cards: SERVICE_CARDS },
]

/** A deck's name as shown: built-in decks are translated, the learner's own are shown as stored. */
export function deckName(deck: Deck, t: (key: UiKey) => string, cat: Catalog): string {
  if (deck.own) return deck.name
  if (deck.id === 'services') return t('cards.deck.services')
  const domain = DOMAIN_BY_ID.get(deck.id.slice(1))
  return domain ? `${domain.id}. ${cat.domain(domain).title}` : deck.name
}

/** The catalog entry behind a generated service card (`svc-<serviceId>`), if it is one. */
export const serviceOfCard = (card: StudyCard) => (card.id.startsWith('svc-') ? SERVICE_BY_ID.get(card.id.slice(4)) : undefined)

export function ownDecks({ decks, myCards }: Settings): Deck[] {
  return decks.map((d) => ({ id: d.id, name: d.name, own: true, cards: myCards.filter((c) => c.deckId === d.id).map(fromOwn) }))
}

export const allDecks = (settings: Settings): Deck[] => [...BUILT_IN_DECKS, ...ownDecks(settings)]

/** What a review page asks for: one deck, one objective group's built-in cards, or (neither) every deck. */
export interface CardQuery {
  deck?: string | null
  objective?: string | null
}

export function cardsFor({ deck, objective }: CardQuery, settings: Settings): StudyCard[] {
  if (objective) return BUILT_IN_CARDS.filter((c) => c.groupId === objective)
  const decks = allDecks(settings)
  if (deck) return decks.find((d) => d.id === deck)?.cards ?? []
  return decks.flatMap((d) => d.cards)
}
