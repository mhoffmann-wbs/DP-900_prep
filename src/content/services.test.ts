import { describe, expect, it } from 'vitest'
import { MODULE_BY_ID } from './blueprint'
import { SERVICES, SERVICE_BY_ID } from './services'

describe('service catalog', () => {
  it('has unique slug ids and names', () => {
    expect(SERVICE_BY_ID.size).toBe(SERVICES.length)
    expect(new Set(SERVICES.map((s) => s.name)).size).toBe(SERVICES.length)
    for (const s of SERVICES) expect(s.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it('describes every entry and links it to Microsoft Learn', () => {
    for (const s of SERVICES) {
      expect(s.oneLiner, s.id).toBeTruthy()
      expect(s.url, s.id).toMatch(/^https:\/\/learn\.microsoft\.com\/en-us\//)
    }
  })

  it('names real DP-900T00 modules and real parent services', () => {
    for (const s of SERVICES) for (const m of s.modules) expect(MODULE_BY_ID.has(m), `${s.id}: module ${m}`).toBe(true)
    for (const s of SERVICES.filter((x) => x.featureOf !== undefined)) expect(SERVICE_BY_ID.has(s.featureOf!), s.id).toBe(true)
  })

  it('explains every entry the modules don’t name', () => {
    for (const s of SERVICES.filter((x) => x.modules.length === 0)) expect(s.status, s.id).toBeDefined()
  })
})
