import { useSyncExternalStore } from 'react'
import { z } from 'zod'

// All persisted learner state lives behind this module. Bump VERSION and add a
// migration in `load()` and `importProgress()` whenever the shape changes, and
// keep ProgressSchema in step; never read localStorage elsewhere.
const STORAGE_KEY = 'dp900:progress'
const VERSION = 1

export interface ItemStat {
  attempts: number
  correct: number
  lastCorrect: boolean
  lastAt: number
  /** Consecutive correct answers; a wrong answer resets it to 0. */
  streak: number
}

export interface ScoreRowRecord {
  id: string
  earned: number
  possible: number
}

export interface MockResult {
  at: number
  /** Matching, build-list and case-study items were included. */
  extended: boolean
  /** Points, since multi-part questions earn partial credit. */
  earned: number
  possible: number
  percent: number
  /** Scaled-score estimate (1–1,000). */
  scaled: number
  passed: boolean
  domains: ScoreRowRecord[]
}

export interface Progress {
  version: typeof VERSION
  /** Include matching, build-list and case-study items in practice and the question bank. */
  extendedInPractice: boolean
  /** Include them in the mock exam. */
  extendedInMock: boolean
  items: Record<string, ItemStat>
  mockResults: MockResult[]
  /** Group ids whose lesson the learner marked as read. */
  lessonsRead: string[]
}

function empty(): Progress {
  return { version: VERSION, extendedInPractice: true, extendedInMock: true, items: {}, mockResults: [], lessonsRead: [] }
}

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as { version?: number }
    if (parsed.version !== VERSION) return empty()
    return { ...empty(), ...parsed } as Progress
  } catch {
    return empty()
  }
}

let state: Progress = load()
const listeners = new Set<() => void>()

function commit(next: Progress) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be unavailable (private mode, quota); keep in-memory state.
  }
  listeners.forEach((l) => l())
}

export function getProgress(): Progress {
  return state
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress)
}

export function recordAnswer(itemId: string, correct: boolean, at: number = Date.now()) {
  const prev = state.items[itemId] ?? { attempts: 0, correct: 0, lastCorrect: false, lastAt: 0, streak: 0 }
  commit({
    ...state,
    items: {
      ...state.items,
      [itemId]: {
        attempts: prev.attempts + 1,
        correct: prev.correct + (correct ? 1 : 0),
        lastCorrect: correct,
        lastAt: at,
        streak: correct ? prev.streak + 1 : 0,
      },
    },
  })
}

export function recordMockResult(result: MockResult) {
  commit({ ...state, mockResults: [...state.mockResults, result] })
}

export function setExtended(which: 'extendedInPractice' | 'extendedInMock', on: boolean) {
  commit({ ...state, [which]: on })
}

export function setLessonRead(groupId: string, read: boolean) {
  const others = state.lessonsRead.filter((id) => id !== groupId)
  commit({ ...state, lessonsRead: read ? [...others, groupId] : others })
}

// Imports come from files people pick, so they are validated in full before replacing anything.
const count = z.number().int().nonnegative()
const row = z.object({ id: z.string(), earned: count, possible: count })
const ProgressSchema = z.object({
  version: z.literal(VERSION),
  extendedInPractice: z.boolean(),
  extendedInMock: z.boolean(),
  items: z.record(
    z.string(),
    z.object({ attempts: count, correct: count, lastCorrect: z.boolean(), lastAt: z.number(), streak: count }),
  ),
  mockResults: z.array(
    z.object({
      at: z.number(),
      extended: z.boolean(),
      earned: count,
      possible: count,
      percent: z.number(),
      scaled: z.number(),
      passed: z.boolean(),
      domains: z.array(row),
    }),
  ),
  lessonsRead: z.array(z.string()),
})

const EXPORT_APP = 'dp-900-prep'

/** The learner's progress as a JSON document they can save and import elsewhere. */
export function exportProgress(at: Date = new Date()): string {
  return JSON.stringify({ app: EXPORT_APP, exportedAt: at.toISOString(), progress: state }, null, 2)
}

/**
 * Replaces all progress with the contents of an export.
 * Throws an Error with a message for the learner if the file isn't a usable export.
 */
export function importProgress(json: string) {
  let doc: { app?: unknown; progress?: { version?: unknown } }
  try {
    doc = JSON.parse(json)
  } catch {
    throw new Error("This file isn't valid JSON.")
  }
  if (doc?.app !== EXPORT_APP || typeof doc.progress !== 'object' || doc.progress === null) {
    throw new Error("This file isn't an DP-900 Prep progress export.")
  }
  const { version } = doc.progress
  if (typeof version === 'number' && version > VERSION) {
    throw new Error('This export comes from a newer version of the app. Reload the app, then import it again.')
  }
  const result = ProgressSchema.safeParse({ ...empty(), ...doc.progress })
  if (!result.success) throw new Error('This export is damaged or incomplete, so nothing was imported.')
  commit(result.data)
}

export function resetProgress() {
  commit(empty())
}

/** Re-read from storage. Used by tests after manipulating localStorage directly. */
export function reloadProgress() {
  state = load()
  listeners.forEach((l) => l())
}
