import type { MDXComponents } from 'mdx/types'
import type { ComponentType } from 'react'
import { type GuideMeta, guideMetaSchema } from '../schema'

// One MDX file per guide: <slug>.mdx (e.g. cheat-sheet.mdx), exporting `meta`.
interface GuideModule {
  default: ComponentType<{ components?: MDXComponents }>
  meta: unknown
}

const modules = import.meta.glob<GuideModule>('./*.mdx', { eager: true })

export interface Guide {
  meta: GuideMeta
  Content: GuideModule['default']
}

const bySlug = (mods: Record<string, GuideModule>): Map<string, Guide> =>
  new Map(
    Object.values(mods).map((mod) => {
      const meta = guideMetaSchema.parse(mod.meta)
      return [meta.slug, { meta, Content: mod.default }]
    }),
  )

export const GUIDES: Map<string, Guide> = bySlug(modules)

/** German guides: whole-file translations in ./de/, same file name. */
export const GUIDES_DE: Map<string, Guide> = bySlug(import.meta.glob<GuideModule>('./de/*.mdx', { eager: true }))

/** The guide in `lang`, falling back to English; `translated` is false when German has none yet. */
export function guideIn(lang: 'en' | 'de', slug: string): { guide: Guide; translated: boolean } | undefined {
  const de = lang === 'de' ? GUIDES_DE.get(slug) : undefined
  if (de) return { guide: de, translated: true }
  const en = GUIDES.get(slug)
  return en && { guide: en, translated: lang === 'en' }
}

/** The guides in the order the nav and the home page list them. */
export const GUIDE_ORDER = ['cheat-sheet', 'exam-day'] as const
