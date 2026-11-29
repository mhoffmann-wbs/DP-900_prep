// Normalization step-through: a flat rides spreadsheet split, step by step,
// into riders, stations and rides, with the update, insert and delete
// anomalies played out on every step. The content holds the normalized seed
// rows; the flat sheet and each step are derived from them.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)
const id = z.number().int().positive()

export const paramsSchema = z
  .object({
    riders: z.array(z.object({ id, firstName: nonEmpty, lastName: nonEmpty, email: z.email() })).min(2),
    stations: z.array(z.object({ id, name: nonEmpty, district: nonEmpty })).min(2),
    rides: z.array(z.object({ id, riderId: id, stationId: id, minutes: id })).min(4),
    /** One entry per stage, flat sheet first: what changes and which rules it applies. */
    steps: z.array(z.object({ title: nonEmpty, rules: z.array(nonEmpty), text: nonEmpty })).length(3),
    /** The three anomalies, played out on each stage. */
    update: z.object({ riderId: id, newEmail: z.email(), label: nonEmpty }),
    insert: z.object({ name: nonEmpty, district: nonEmpty, label: nonEmpty }),
    delete: z.object({ rideId: id, label: nonEmpty }),
  })
  .superRefine((p, ctx) => {
    for (const r of p.rides) {
      if (!p.riders.some((x) => x.id === r.riderId)) ctx.addIssue({ code: 'custom', message: `ride ${r.id}: no rider ${r.riderId}` })
      if (!p.stations.some((x) => x.id === r.stationId)) ctx.addIssue({ code: 'custom', message: `ride ${r.id}: no station ${r.stationId}` })
    }
  })

export type NormalizationParams = z.infer<typeof paramsSchema>

export interface Table {
  name: string
  columns: string[]
  rows: string[][]
  /** Primary key column, if the table has one. */
  key?: string
  /** Foreign key columns, each pointing at another table's key. */
  foreign?: Record<string, string>
}

export type Stage = 0 | 1 | 2

/** The tables at a stage: 0 is the flat sheet, 1 has riders split out, 2 has stations split out too. */
export function tablesAt(p: NormalizationParams, stage: Stage): Table[] {
  const rider = (rid: number) => p.riders.find((r) => r.id === rid)!
  const station = (sid: number) => p.stations.find((s) => s.id === sid)!
  if (stage === 0)
    return [
      {
        name: 'rides spreadsheet',
        columns: ['ride', 'rider', 'rider_email', 'start_station', 'district', 'minutes'],
        rows: p.rides.map((r) => {
          const [ri, s] = [rider(r.riderId), station(r.stationId)]
          return [String(r.id), `${ri.firstName} ${ri.lastName}`, ri.email, s.name, s.district, String(r.minutes)]
        }),
      },
    ]
  const riders: Table = {
    name: 'riders',
    columns: ['rider_id', 'first_name', 'last_name', 'email'],
    rows: p.riders.map((r) => [String(r.id), r.firstName, r.lastName, r.email]),
    key: 'rider_id',
  }
  if (stage === 1)
    return [
      riders,
      {
        name: 'rides',
        columns: ['ride_id', 'rider_id', 'start_station', 'district', 'minutes'],
        rows: p.rides.map((r) => [String(r.id), String(r.riderId), station(r.stationId).name, station(r.stationId).district, String(r.minutes)]),
        key: 'ride_id',
        foreign: { rider_id: 'riders' },
      },
    ]
  return [
    riders,
    { name: 'stations', columns: ['station_id', 'name', 'district'], rows: p.stations.map((s) => [String(s.id), s.name, s.district]), key: 'station_id' },
    {
      name: 'rides',
      columns: ['ride_id', 'rider_id', 'start_station_id', 'minutes'],
      rows: p.rides.map((r) => [String(r.id), String(r.riderId), String(r.stationId), String(r.minutes)]),
      key: 'ride_id',
      foreign: { rider_id: 'riders', start_station_id: 'stations' },
    },
  ]
}

/** How many cells hold this exact value, across all tables: the copies of one fact. */
export const copiesOf = (tables: readonly Table[], value: string) => tables.reduce((n, t) => n + t.rows.flat().filter((c) => c === value).length, 0)

/** Update anomaly: the rows that must change when a rider's email changes. Miss one and the data contradicts itself. */
export function rowsToUpdate(p: NormalizationParams, stage: Stage, riderId: number): number {
  const email = p.riders.find((r) => r.id === riderId)!.email
  return tablesAt(p, stage).reduce((n, t) => n + t.rows.filter((row) => row.includes(email)).length, 0)
}

/** Insert anomaly: a new station can only be recorded once the design has a table for stations. */
export const canAddStationWithoutRide = (p: NormalizationParams, stage: Stage) => tablesAt(p, stage).some((t) => t.name === 'stations')

/** Delete anomaly: after deleting the ride, is its rider still on record? */
export function riderKeptAfterDelete(p: NormalizationParams, stage: Stage, rideId: number): boolean {
  const ride = p.rides.find((r) => r.id === rideId)!
  const email = p.riders.find((r) => r.id === ride.riderId)!.email
  const after = tablesAt(p, stage).map((t) => ({ ...t, rows: t.name.startsWith('rides') ? t.rows.filter((row) => row[0] !== String(rideId)) : t.rows }))
  return copiesOf(after, email) > 0
}
