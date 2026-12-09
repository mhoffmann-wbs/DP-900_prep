import type { MDXComponents } from 'mdx/types'
import type { ComponentType } from 'react'
import { type LessonMeta, lessonMetaSchema } from '../schema'

// One MDX file per objective group: <groupId>.mdx (e.g. 2.1.mdx), exporting `meta`.
interface LessonModule {
  default: ComponentType<{ components?: MDXComponents }>
  meta: unknown
}

const modules = import.meta.glob<LessonModule>('./*.mdx', { eager: true })

export interface Lesson {
  meta: LessonMeta
  Content: LessonModule['default']
}

const byGroup = (mods: Record<string, LessonModule>): Map<string, Lesson> =>
  new Map(
    Object.values(mods).map((mod) => {
      const meta = lessonMetaSchema.parse(mod.meta)
      return [meta.groupId, { meta, Content: mod.default }]
    }),
  )

export const LESSONS: Map<string, Lesson> = byGroup(modules)

/** German lessons: whole-file translations in ./de/, same file name; i18n/mdx.de.test.ts checks they match. */
export const LESSONS_DE: Map<string, Lesson> = byGroup(import.meta.glob<LessonModule>('./de/*.mdx', { eager: true }))

/** The lesson in `lang`, falling back to English; `translated` is false when German has none yet. */
export function lessonIn(lang: 'en' | 'de', groupId: string): { lesson: Lesson; translated: boolean } | undefined {
  const de = lang === 'de' ? LESSONS_DE.get(groupId) : undefined
  if (de) return { lesson: de, translated: true }
  const en = LESSONS.get(groupId)
  return en && { lesson: en, translated: lang === 'en' }
}

/** Every lesson body must contain these sections, in this order. */
export const REQUIRED_SECTIONS = ['## Big idea', '## Key concepts', '## At Brightspoke', '## Azure services', '## Exam traps'] as const

/** The same sections in a German lesson (translation/de/decisions.jsonl, lessons-1). */
export const REQUIRED_SECTIONS_DE = ['## Das Wichtigste in Kürze', '## Wichtige Konzepte', '## Bei Brightspoke', '## Azure-Dienste', '## Prüfungsfallen'] as const

/**
 * Every `<SqlCell sql={`…`} />` in an MDX source, for the tests that run them. A
 * cell that demonstrates a failure says so with `error="…"` (text the error
 * message contains); the component ignores it.
 */
export const sqlCellsIn = (source: string) =>
  [...source.matchAll(/<SqlCell\b([\s\S]*?)\/>/g)].map((m) => ({
    sql: /sql=\{`([\s\S]*?)`\}/.exec(m[1]!)?.[1]?.trim() ?? '',
    error: /error="([^"]+)"/.exec(m[1]!)?.[1],
  }))
