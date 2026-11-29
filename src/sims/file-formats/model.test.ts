import { describe, expect, it } from 'vitest'
import data from '../../content/sims/file-formats.json'
import { freshDatabase } from '../../sql/engine'
import { runSql } from '../../sql/run'
import { FORMATS, avroSchema, byteLength, paramsSchema, rowGroups, toCsv, toJson, toXml, valuesRead } from './model'

const params = paramsSchema.parse(data.params)

describe('file format inspector', () => {
  it('shows the first rides exactly as the seed database holds them', async () => {
    const db = await freshDatabase()
    try {
      const outcome = await runSql(
        db,
        `SELECT ride_id, rider_id, start_station_id, to_char(started_at, 'YYYY-MM-DD HH24:MI'), distance_km FROM rides WHERE ride_id <= ${params.rows.length} ORDER BY ride_id`,
      )
      expect(outcome.ok && outcome.results[0]!.rows).toEqual(params.rows)
    } finally {
      await db.close()
    }
  })

  it('lists the five formats in order, with Parquet the only columnar one', () => {
    expect(params.formats.map((f) => f.id)).toEqual([...FORMATS])
    expect(params.formats.filter((f) => f.layout === 'column').map((f) => f.id)).toEqual(['parquet'])
    expect(params.formats.filter((f) => f.readable).map((f) => f.id)).toEqual(['csv', 'json', 'xml'])
  })

  it('writes valid JSON and well-formed text with every value', () => {
    const parsed = JSON.parse(toJson(params.columns, params.rows)) as Record<string, unknown>[]
    expect(parsed).toHaveLength(params.rows.length)
    expect(parsed[0]).toEqual({ ride_id: 1, rider_id: 7, start_station_id: 4, started_at: '2026-09-01 07:00', distance_km: 4.25 })
    expect(toCsv(params.columns, params.rows).split('\n')).toHaveLength(params.rows.length + 1)
    expect(toXml(params.columns, params.rows).match(/<ride>/g)).toHaveLength(params.rows.length)
    expect(toCsv(params.columns, [['a,b', 'say "hi"', 'x', 'y', 'z']]).split('\n')[1]).toBe('"a,b","say ""hi""",x,y,z')
    expect(JSON.parse(avroSchema(params.columns)).fields).toHaveLength(params.columns.length)
  })

  it('measures CSV as the smallest text and XML as the largest', () => {
    const [csv, json, xml] = [toCsv, toJson, toXml].map((f) => byteLength(f(params.columns, params.rows)))
    expect(csv).toBeLessThan(json!)
    expect(json).toBeLessThan(xml!)
  })

  it('splits the rows into row groups of column chunks', () => {
    const groups = rowGroups(params.columns, params.rows, params.rowGroupSize)
    expect(groups.map((g) => [g.first, g.last])).toEqual([
      [1, 3],
      [4, 6],
    ])
    expect(groups[1]!.chunks.find((c) => c.column === 'distance_km')!.values).toEqual(['3.75', '6.50', '9.25'])
  })

  it('counts every value for a row file and only the needed columns for a columnar one', () => {
    expect(valuesRead('row', 6, 5, 1)).toBe(30)
    expect(valuesRead('column', 6, 5, 1)).toBe(6)
  })
})
