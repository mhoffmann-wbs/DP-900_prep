// German simulator overlays translate `params` text too. The sim code matches on ids and
// enum values (protected in overlay.ts), and some text-looking fields are seed data or enums
// that share a key name with real text. This keeps every German sim valid and runnable.
import { describe, expect, it } from 'vitest'
import { SIMS } from '../content/sims'
import { localize } from '../i18n/content'
import { SIM_REGISTRY } from './registry'

/** Fields with an ordinary key name whose value must stay exactly as in English. */
const SAME_AS_ENGLISH: Record<string, (params: any) => unknown> = {
  'file-formats': (p) => p.columns.map((c: { name: string }) => c.name), // column names of the seed table
  normalization: (p) => [p.stations.map((s: { name: string }) => s.name), p.insert.name], // station names
  'cosmos-apis': (p) => p.apis.map((a: { view: { text?: string } }) => a.view.text ?? null), // stored JSON documents
  'data-shapes': (p) => p.artefacts.map((a: { view: { text?: string } }) => a.view.text ?? null),
  'sql-chooser': (p) => p.services.map((s: { model: string }) => s.model), // IaaS / PaaS enum
}

describe('German simulators', () => {
  it.each(SIMS.map((sim) => [sim.id, sim]))('%s: German params, if any, pass the sim schema and keep data English', (_id, sim) => {
    const de = localize('de', 'sims', sim).value
    const parsed = SIM_REGISTRY.get(sim.id)!.params.safeParse(de.params)
    expect(parsed.error?.message).toBeUndefined()
    const same = SAME_AS_ENGLISH[sim.id] ?? (() => null)
    expect(same(de.params)).toEqual(same(sim.params))
  })
})
