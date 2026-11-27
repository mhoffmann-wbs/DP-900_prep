// Loads every drill deck in this folder (JSON files named <deckId>.json).
// Content tests validate the files.
import { type DrillDeck, drillDeckSchema } from '../schema'

const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

export const DRILL_FILES: Record<string, unknown> = Object.fromEntries(
  Object.entries(files).map(([path, data]) => [path.replace(/^.*\/(.+)\.json$/, '$1'), data]),
)

const byFirstGroup = (a: DrillDeck, b: DrillDeck) => a.groups[0]!.localeCompare(b.groups[0]!, 'en', { numeric: true }) || a.id.localeCompare(b.id)

export const DRILL_DECKS: DrillDeck[] = Object.values(DRILL_FILES)
  .map((data) => drillDeckSchema.parse(data))
  .sort(byFirstGroup)

export const DRILL_DECK_BY_ID = new Map(DRILL_DECKS.map((d) => [d.id, d]))

/** Every card id of a deck, in deck order. */
export const cardIds = (deck: DrillDeck): string[] => (deck.kind === 'which' ? deck.cards.map((c) => c.id) : deck.items.map((i) => i.id))
