// The Brightspoke seed database as SQL text (bundled by Vite). Node scripts read
// the same files from disk instead (scripts/content-sql.ts).
import data from './seed/data.sql?raw'
import schema from './seed/schema.sql?raw'

export const SEED_SQL = `${schema}\n${data}`

/** The tables a learner sees in the schema browser, in teaching order. */
export const OLTP_TABLES = ['stations', 'bikes', 'riders', 'plans', 'memberships', 'rides', 'payments', 'repairs'] as const
export const STAR_TABLES = ['fact_ride', 'dim_date', 'dim_station', 'dim_rider'] as const
