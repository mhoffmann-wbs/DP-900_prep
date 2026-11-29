import { describe, expect, it } from 'vitest'
import data from '../../content/sims/cosmos-apis.json'
import { APIS, EXISTING, paramsSchema, recommend } from './model'

const params = paramsSchema.parse(data.params)

describe('Cosmos DB API picker', () => {
  it('keeps the API an existing app already speaks', () => {
    expect(recommend('mongodb', false)).toBe('mongodb')
    expect(recommend('table', true)).toBe('table')
    expect(recommend('cassandra', false)).toBe('cassandra')
  })

  it('sends a new app to Gremlin for relationships and to NoSQL otherwise', () => {
    expect(recommend('none', true)).toBe('gremlin')
    expect(recommend('none', false)).toBe('nosql')
  })

  it('gives every scenario the API its situation leads to, and uses every API', () => {
    expect(params.scenarios.filter((s) => recommend(s.existing, s.relationships) !== s.answer).map((s) => s.id)).toEqual([])
    expect(new Set(params.scenarios.map((s) => s.answer))).toEqual(new Set(APIS))
  })

  it('lists the five APIs and the starting points in model order, with PostgreSQL left out', () => {
    expect(params.apis.map((a) => a.id)).toEqual([...APIS])
    expect(params.existing.map((e) => e.id)).toEqual([...EXISTING])
    expect(params.apis.some((a) => /postgres/i.test(a.name))).toBe(false)
    expect(params.notAnApi).toMatch(/PostgreSQL/)
  })

  it('shows Gremlin as a graph and Table as rows keyed by PartitionKey and RowKey', () => {
    const view = (id: string) => params.apis.find((a) => a.id === id)!.view
    expect(view('gremlin').kind).toBe('graph')
    const table = view('table')
    expect(table.kind === 'rows' && table.columns.slice(0, 2)).toEqual(['PartitionKey', 'RowKey'])
  })
})
