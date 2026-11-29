import { describe, expect, it } from 'vitest'
import data from '../../content/sims/normalization.json'
import { freshDatabase } from '../../sql/engine'
import { runSql } from '../../sql/run'
import { type Stage, canAddStationWithoutRide, copiesOf, paramsSchema, riderKeptAfterDelete, rowsToUpdate, tablesAt } from './model'

const params = paramsSchema.parse(data.params)
const STAGES: Stage[] = [0, 1, 2]

async function rows(sql: string) {
  const db = await freshDatabase()
  try {
    const outcome = await runSql(db, sql)
    if (!outcome.ok) throw new Error(outcome.error)
    return outcome.results[0]!.rows
  } finally {
    await db.close()
  }
}

describe('normalization step-through', () => {
  it('uses rides, riders and stations exactly as the seed database holds them', async () => {
    const ids = params.rides.map((r) => r.id).join(', ')
    const expected = await rows(
      `SELECT r.ride_id, ri.first_name || ' ' || ri.last_name, ri.email, s.name, s.district, (extract(epoch FROM r.ended_at - r.started_at) / 60)::integer
       FROM rides AS r JOIN riders AS ri ON ri.rider_id = r.rider_id JOIN stations AS s ON s.station_id = r.start_station_id
       WHERE r.ride_id IN (${ids}) ORDER BY r.ride_id`,
    )
    expect(tablesAt(params, 0)[0]!.rows).toEqual(expected)
    expect(await rows(`SELECT count(*) FROM stations WHERE name = '${params.insert.name}'`)).toEqual([['0']])
  })

  it('stores each fact fewer times as the steps go on', () => {
    expect(STAGES.map((s) => copiesOf(tablesAt(params, s), 'gabriel.costa@example.com'))).toEqual([3, 1, 1])
    expect(STAGES.map((s) => copiesOf(tablesAt(params, s), 'University Gate'))).toEqual([3, 3, 1])
  })

  it('plays out the update, insert and delete anomalies', () => {
    expect(STAGES.map((s) => rowsToUpdate(params, s, params.update.riderId))).toEqual([3, 1, 1])
    expect(STAGES.map((s) => canAddStationWithoutRide(params, s))).toEqual([false, false, true])
    expect(STAGES.map((s) => riderKeptAfterDelete(params, s, params.delete.rideId))).toEqual([false, true, true])
  })

  it('deletes the only ride its rider has in the sheet', () => {
    const ride = params.rides.find((r) => r.id === params.delete.rideId)!
    expect(params.rides.filter((r) => r.riderId === ride.riderId)).toHaveLength(1)
  })

  it('links every foreign key to a table at that stage', () => {
    for (const s of STAGES) {
      const tables = tablesAt(params, s)
      for (const t of tables) for (const target of Object.values(t.foreign ?? {})) expect(tables.some((x) => x.name === target)).toBe(true)
    }
  })
})
