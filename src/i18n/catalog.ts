// Blueprint and service catalog in the learner's language. Pages keep working on the
// English objects (ids, weights, modules) and pass each one through the catalog where
// they show its text. An entry without a clean, current German overlay stays English.
import { useMemo } from 'react'
import { DOMAIN_BY_ID, GROUP_BY_ID, OBJECTIVE_BY_ID, type Domain, type Group, type LearnModule, type Objective } from '../content/blueprint'
import blueprintDe from '../content/i18n/de/blueprint.json'
import servicesDe from '../content/i18n/de/services.json'
import type { Service } from '../content/services'
import type { Lang } from '../progress/store'
import { BLUEPRINT_ITEMS, SERVICE_ITEMS, domainKey, groupKey, moduleKey, objectiveKey, type CatalogItem } from './catalog-items'
import { useLang } from './lang'
import { applyOverlay, type Overlay } from './overlay'

export interface Catalog {
  domain(d: Domain): Domain
  /** The group with its title and bullets localized. */
  group(g: Group): Group
  objective(o: Objective): Objective
  module(m: LearnModule): LearnModule
  service(s: Service): Service
  /** Title of a domain ("2") or an objective group ("2.1"), or a bullet's text ("2.1.3"), by id. */
  title(id: string): string | undefined
}

/** Microsoft Learn pages exist in German at the same path: link German learners there. */
export function localUrl(lang: Lang, url: string): string {
  return lang === 'de' ? url.replace('//learn.microsoft.com/en-us/', '//learn.microsoft.com/de-de/') : url
}

/** German text by item id, for the items whose overlay is clean and current. */
function germanText(items: CatalogItem[], overlays: unknown): Map<string, CatalogItem> {
  const byId = new Map((overlays as Overlay[]).map((o) => [o.id, o]))
  const out = new Map<string, CatalogItem>()
  for (const item of items) {
    const result = applyOverlay(item, byId.get(item.id))
    if (result.status === 'translated') out.set(item.id, result.value)
  }
  return out
}

const english: Catalog = {
  domain: (d) => d,
  group: (g) => g,
  objective: (o) => o,
  module: (m) => m,
  service: (s) => s,
  title: (id) => (GROUP_BY_ID.get(id) ?? DOMAIN_BY_ID.get(id))?.title ?? OBJECTIVE_BY_ID.get(id)?.text,
}

/** Same object in, same object out, so React memo and keys stay stable. */
function cached<T extends object>(make: (value: T) => T): (value: T) => T {
  const cache = new WeakMap<T, T>()
  return (value) => {
    let hit = cache.get(value)
    if (!hit) cache.set(value, (hit = make(value)))
    return hit
  }
}

function makeGerman(): Catalog {
  const text = new Map([...germanText(BLUEPRINT_ITEMS, blueprintDe), ...germanText(SERVICE_ITEMS, servicesDe)])
  const objective = cached<Objective>((o) => ({ ...o, text: text.get(objectiveKey(o.id))?.text ?? o.text }))
  const domain = cached<Domain>((d) => {
    const de = text.get(domainKey(d.id))
    return de ? { ...d, title: de.title!, ...(d.glanceTitle && { glanceTitle: de.glanceTitle }) } : d
  })
  const group = cached<Group>((g) => ({
    ...g,
    title: text.get(groupKey(g.id))?.title ?? g.title,
    objectives: g.objectives.map(objective),
  }))
  return {
    domain,
    group,
    objective,
    module: cached<LearnModule>((m) => {
      const de = text.get(moduleKey(m.id))
      const url = localUrl('de', m.url)
      return de ? { ...m, url, title: de.title!, ...(m.exercise && { exercise: de.exercise }) } : { ...m, url }
    }),
    service: cached<Service>((s) => {
      const de = text.get(s.id)
      const url = localUrl('de', s.url)
      if (!de) return { ...s, url }
      return { ...s, url, name: de.name!, oneLiner: de.oneLiner!, ...(s.status && { status: { ...s.status, text: de.status! } }) }
    }),
    title: (id) => {
      const g = GROUP_BY_ID.get(id)
      if (g) return group(g).title
      const d = DOMAIN_BY_ID.get(id)
      if (d) return domain(d).title
      const o = OBJECTIVE_BY_ID.get(id)
      return o && objective(o).text
    },
  }
}

let german: Catalog | undefined

/** The catalog for `lang`, for plain modules; components use useCatalog(). */
export function catalogFor(lang: Lang): Catalog {
  return lang === 'en' ? english : (german ??= makeGerman())
}

export function useCatalog(): Catalog {
  const lang = useLang()
  return useMemo(() => catalogFor(lang), [lang])
}
