// German content overlays, applied where pages pick their content. English content
// stays the single source: ids, stats and the sampler all work on English items, and
// a page swaps in the German version of each item it shows.
//
// Grade an item with the same object you render: drop-down and match responses hold
// option text, so a German response only matches the German item.
import { useMemo } from 'react'
import type { Lang } from '../progress/store'
import { useLang } from './lang'
import { applyOverlay, type Overlay } from './overlay'

const g = (files: Record<string, unknown>) => files
const OVERLAY_FILES = {
  questions: g(import.meta.glob<unknown>('../content/questions/de/*.json', { eager: true, import: 'default' })),
  flashcards: g(import.meta.glob<unknown>('../content/flashcards/de/*.json', { eager: true, import: 'default' })),
  drills: g(import.meta.glob<unknown>('../content/drills/de/*.json', { eager: true, import: 'default' })),
  exercises: g(import.meta.glob<unknown>('../content/exercises/de/*.json', { eager: true, import: 'default' })),
  sims: g(import.meta.glob<unknown>('../content/sims/de/*.json', { eager: true, import: 'default' })),
}

export type OverlayArea = keyof typeof OVERLAY_FILES

/** Overlays by id. A file holds an array of overlays, or one overlay (drill decks, sims). */
export function overlayIndex(files: Record<string, unknown>): Map<string, Overlay> {
  const index = new Map<string, Overlay>()
  for (const data of Object.values(files)) for (const overlay of [data].flat() as Overlay[]) index.set(overlay.id, overlay)
  return index
}

/** Every German object localize() has handed out, so any component can tell a German item from an English one. */
const german = new WeakSet<object>()

const indexes = new Map<OverlayArea, Map<string, Overlay>>()
const results = new Map<OverlayArea, WeakMap<object, { value: unknown; translated: boolean }>>()

/** Tests only: use these overlays for `area` instead of the files on disk. */
export function setOverlaysForTest(area: OverlayArea, overlays: Overlay[]) {
  indexes.set(area, overlayIndex({ test: overlays }))
  results.delete(area)
}

/**
 * The item in `lang`, and whether it is translated. English, or any item without a clean,
 * current overlay, comes back as the English item itself (same object), never half-translated.
 */
export function localize<T extends { id: string }>(lang: Lang, area: OverlayArea, item: T): { value: T; translated: boolean } {
  if (lang === 'en') return { value: item, translated: true }
  let index = indexes.get(area)
  if (!index) indexes.set(area, (index = overlayIndex(OVERLAY_FILES[area])))
  let cache = results.get(area)
  if (!cache) results.set(area, (cache = new WeakMap()))
  let hit = cache.get(item)
  if (!hit) {
    const result = applyOverlay(item, index.get(item.id))
    hit = { value: result.value, translated: result.status === 'translated' }
    if (hit.translated) german.add(hit.value as object)
    cache.set(item, hit)
  }
  return hit as { value: T; translated: boolean }
}

/** The items that exist in `lang` (all of them in English): a German mock exam never mixes in English items. */
export function translatedOnly<T extends { id: string }>(lang: Lang, area: OverlayArea, items: readonly T[]): readonly T[] {
  return lang === 'en' ? items : items.filter((item) => localize(lang, area, item).translated)
}

/** loc(item) gives the item in the learner's language; loc.translated(item) says if it is. */
export function useLocalize(area: OverlayArea) {
  const lang = useLang()
  return useMemo(
    () =>
      Object.assign(<T extends { id: string }>(item: T): T => localize(lang, area, item).value, {
        /** False when German is on and this item has no German version (show the "English only" note). */
        translated: <T extends { id: string }>(item: T): boolean => lang === 'en' || german.has(item) || localize(lang, area, item).translated,
      }),
    [lang, area],
  )
}

/**
 * True when German is on but this content object is the English one: the page shows an
 * "only in English" note and marks the content lang="en" for screen readers.
 */
export function useEnglishOnly(item: object): boolean {
  return useLang() === 'de' && !german.has(item)
}
