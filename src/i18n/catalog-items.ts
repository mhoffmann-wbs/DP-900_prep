// The translatable text of the blueprint and the service catalog, as overlay items.
// Both live in TypeScript (blueprint.ts, services.ts), not in JSON, so each domain,
// group, bullet, module and service is projected onto a small object holding only
// its text. German overlays (src/content/i18n/de/blueprint.json, services.json) are
// keyed by these ids and carry the usual srcHash, so an English change marks them stale.
// Runs in plain Node too (i18n:check), so imports carry .ts extensions.
import { DOMAINS, GROUPS, LEARN_MODULES } from '../content/blueprint.ts'
import { SERVICES } from '../content/services.ts'

export type CatalogItem = { id: string; [field: string]: string }

const defined = (item: Record<string, string | undefined>): CatalogItem =>
  Object.fromEntries(Object.entries(item).filter(([, v]) => v !== undefined)) as CatalogItem

export const domainKey = (id: string) => `domain:${id}`
export const groupKey = (id: string) => `group:${id}`
export const objectiveKey = (id: string) => `objective:${id}`
export const moduleKey = (id: number) => `module:${id}`

/** Domain, group and bullet titles, and module titles: overlaid by i18n/de/blueprint.json. */
export const BLUEPRINT_ITEMS: CatalogItem[] = [
  ...DOMAINS.map((d) => defined({ id: domainKey(d.id), title: d.title, glanceTitle: d.glanceTitle })),
  ...GROUPS.flatMap((g) => [
    defined({ id: groupKey(g.id), title: g.title }),
    ...g.objectives.map((o) => defined({ id: objectiveKey(o.id), text: o.text })),
  ]),
  ...LEARN_MODULES.map((m) => defined({ id: moduleKey(m.id), title: m.title, exercise: m.exercise })),
]

/** Service name, one-liner and status note: overlaid by i18n/de/services.json. Ids are the service ids. */
export const SERVICE_ITEMS: CatalogItem[] = SERVICES.map((s) =>
  defined({ id: s.id, name: s.name, oneLiner: s.oneLiner, status: s.status?.text }),
)

/** Overlay file (under src/content) → the items it overlays. */
export const CATALOG_FILES = {
  'i18n/de/blueprint.json': BLUEPRINT_ITEMS,
  'i18n/de/services.json': SERVICE_ITEMS,
} as const
