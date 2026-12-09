import type { MDXComponents } from 'mdx/types'
import type { ComponentType } from 'react'
import { type WalkthroughMeta, walkthroughMetaSchema } from '../schema'

// One MDX file per walkthrough: <id>.mdx, exporting `meta`.
interface WalkthroughModule {
  default: ComponentType<{ components?: MDXComponents }>
  meta: unknown
}

const modules = import.meta.glob<WalkthroughModule>('./*.mdx', { eager: true })

export interface Walkthrough {
  meta: WalkthroughMeta
  Content: WalkthroughModule['default']
}

/** The walkthroughs in the order the list shows them. */
export const WALKTHROUGH_ORDER = ['azure-sql', 'storage', 'cosmos-db', 'fabric-lakehouse', 'fabric-eventstream', 'power-bi'] as const

export const WALKTHROUGHS: Walkthrough[] = Object.values(modules)
  .map((mod) => ({ meta: walkthroughMetaSchema.parse(mod.meta), Content: mod.default }))
  .sort((a, b) => WALKTHROUGH_ORDER.indexOf(a.meta.id as never) - WALKTHROUGH_ORDER.indexOf(b.meta.id as never))

export const WALKTHROUGH_BY_ID = new Map(WALKTHROUGHS.map((w) => [w.meta.id, w]))

/**
 * German walkthroughs: whole-file translations in ./de/, same file name. Ticked steps are stored
 * by index, so a German file must have the same steps in the same order (walkthroughs.test.ts).
 */
export const WALKTHROUGHS_DE = new Map(
  Object.values(import.meta.glob<WalkthroughModule>('./de/*.mdx', { eager: true })).map((mod) => {
    const meta = walkthroughMetaSchema.parse(mod.meta)
    return [meta.id, { meta, Content: mod.default }]
  }),
)

/** The walkthrough in `lang`, falling back to English; `translated` is false when German has none yet. */
export function walkthroughIn(lang: 'en' | 'de', id: string): { walkthrough: Walkthrough; translated: boolean } | undefined {
  const de = lang === 'de' ? WALKTHROUGHS_DE.get(id) : undefined
  if (de) return { walkthrough: de, translated: true }
  const en = WALKTHROUGH_BY_ID.get(id)
  return en && { walkthrough: en, translated: lang === 'en' }
}

/** Every walkthrough body must contain these sections, in this order. */
export const REQUIRED_SECTIONS = ['## Before you start', '## Steps', '## What this shows for the exam', '## Teardown'] as const
