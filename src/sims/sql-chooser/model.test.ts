import { describe, expect, it } from 'vitest'
import data from '../../content/sims/sql-chooser.json'
import { NEEDS, OPTIONS, SERVICES, STARTS, paramsSchema, recommend } from './model'

const params = paramsSchema.parse(data.params)

describe('Azure SQL chooser', () => {
  it('sends a new app to SQL Database and an existing SQL Server to Managed Instance', () => {
    expect(recommend('new', [])).toEqual({ service: 'sql-db', options: [] })
    expect(recommend('sqlserver', [])).toEqual({ service: 'sql-mi', options: [] })
  })

  it('needs a virtual machine for operating-system access or complete control', () => {
    expect(recommend('new', ['control', 'pool']).service).toBe('sql-vm')
    expect(recommend('sqlserver', ['control']).service).toBe('sql-vm')
  })

  it('sends open-source engines to their managed service whatever the needs', () => {
    expect(recommend('postgresql', ['control']).service).toBe('postgresql')
    expect(recommend('mysql', [...NEEDS]).service).toBe('mysql')
  })

  it('names the SQL Database options the needs point to', () => {
    expect(recommend('new', ['pool', 'huge']).options).toEqual(['elastic-pool', 'hyperscale'])
    expect(recommend('new', ['idle']).options).toEqual(['serverless'])
    expect(recommend('sqlserver', ['idle']).options).toEqual([])
  })

  it('gives every scenario the service its situation leads to, and uses every service', () => {
    expect(params.scenarios.filter((s) => recommend(s.start, s.needs).service !== s.answer).map((s) => s.id)).toEqual([])
    expect(new Set(params.scenarios.map((s) => s.answer))).toEqual(new Set(SERVICES))
  })

  it('lists starts, needs, options and services in model order', () => {
    expect(params.starts.map((s) => s.id)).toEqual([...STARTS])
    expect(params.needs.map((n) => n.id)).toEqual([...NEEDS])
    expect(params.options.map((o) => o.id)).toEqual([...OPTIONS])
    expect(params.services.map((s) => s.id)).toEqual([...SERVICES])
    expect(params.services.filter((s) => s.model === 'IaaS').map((s) => s.id)).toEqual(['sql-vm'])
  })
})
