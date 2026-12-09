import { describe, expect, it } from 'vitest'
import { DOMAIN_BY_ID, GROUP_BY_ID, MODULE_BY_ID } from '../content/blueprint'
import glossary from '../content/i18n/de/glossary.json'
import { SERVICES, SERVICE_BY_ID } from '../content/services'
import { catalogFor, localUrl } from './catalog'
import { BLUEPRINT_ITEMS, SERVICE_ITEMS } from './catalog-items'

const de = catalogFor('de')
const en = catalogFor('en')

describe('catalog', () => {
  it('gives back the English objects unchanged in English', () => {
    const g = GROUP_BY_ID.get('2.1')!
    expect(en.group(g)).toBe(g)
    expect(en.title('2.1.3')).toBe('Identify common structured query language (SQL) statements')
  })

  it('translates titles, bullets and modules, keeping ids and numbers', () => {
    const g = de.group(GROUP_BY_ID.get('2.1')!)
    expect(g.title).toBe('Relationale Konzepte beschreiben')
    expect(g.objectives.map((o) => o.id)).toEqual(['2.1.1', '2.1.2', '2.1.3', '2.1.4'])
    expect(g.modules).toEqual([3])
    expect(de.domain(DOMAIN_BY_ID.get('4')!).glanceTitle).toBe('Eine Analyseworkload in Azure beschreiben')
    expect(de.title('3.2.2')).toBe('Azure Cosmos DB-APIs beschreiben')
    expect(de.title('nope')).toBeUndefined()
    const m = de.module(MODULE_BY_ID.get(4)!)
    expect(m.url).toContain('learn.microsoft.com/de-de/training/')
    expect(m.exercise).toBe('Ein Azure-Abonnement mit Administratorzugriff')
  })

  it('returns the same object each time, so React keys and memos hold', () => {
    const g = GROUP_BY_ID.get('1.1')!
    expect(de.group(g)).toBe(de.group(g))
  })

  it('has a current German overlay for every blueprint and catalog entry', () => {
    for (const item of BLUEPRINT_ITEMS) {
      const [kind, id] = item.id.split(':') as [string, string]
      if (kind === 'module') continue
      expect(de.title(id), item.id).not.toBe(en.title(id))
    }
    for (const item of SERVICE_ITEMS) expect(de.service(SERVICE_BY_ID.get(item.id)!).oneLiner, item.id).not.toBe(item.oneLiner)
  })

  it('names services as the glossary does', () => {
    for (const s of SERVICES) {
      const entry = glossary.find((g) => g.en === s.name && g.kind === 'product')
      if (!entry) continue
      const expected = entry.rule === 'both' && entry.de !== entry.en ? `${entry.de} (${entry.en})` : entry.de
      expect(de.service(s).name, s.id).toBe(expected)
    }
  })

  it('links German learners to the German Learn pages', () => {
    expect(localUrl('de', 'https://learn.microsoft.com/en-us/azure/storage/')).toBe('https://learn.microsoft.com/de-de/azure/storage/')
    expect(localUrl('en', 'https://learn.microsoft.com/en-us/azure/storage/')).toBe('https://learn.microsoft.com/en-us/azure/storage/')
    expect(localUrl('de', 'https://www.postgresql.org/docs/')).toBe('https://www.postgresql.org/docs/')
  })
})
