// Loads every exercise file in this folder (JSON arrays named <groupId>.json).
// Content tests validate the files.
import { type Exercise, exerciseFileSchema } from '../schema'

const files = import.meta.glob<unknown>('./*.json', { eager: true, import: 'default' })

export const EXERCISE_FILES: Record<string, unknown> = Object.fromEntries(
  Object.entries(files).map(([path, data]) => [path.replace(/^.*\/(.+)\.json$/, '$1'), data]),
)

/** In study-guide order, then file order. */
export const EXERCISES: Exercise[] = Object.entries(EXERCISE_FILES)
  .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
  .flatMap(([, data]) => exerciseFileSchema.parse(data))

export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))
