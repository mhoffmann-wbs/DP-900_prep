import { describe, expect, it } from 'vitest'
import data from '../../content/sims/oltp-olap.json'
import { freshDatabase } from '../../sql/engine'
import { type StatementResult, lastResultSet, runSql, sameResult } from '../../sql/run'
import { OLTP_TABLES, STAR_TABLES } from '../../sql/seed'
import { paramsSchema, tablesIn, workDone } from './model'

const params = paramsSchema.parse(data.params)

async function run(sql: string): Promise<StatementResult[]> {
  const db = await freshDatabase()
  try {
    const outcome = await runSql(db, sql)
    if (!outcome.ok) throw new Error(`${outcome.error}\n${sql}`)
    return outcome.results
  } finally {
    await db.close()
  }
}

describe('OLTP vs. OLAP', () => {
  it.each(params.operations.map((o) => [o.id, o] as const))('operation %s runs on the operational tables and touches at most two rows', async (_, op) => {
    expect(tablesIn(op.sql).every((t) => (OLTP_TABLES as readonly string[]).includes(t))).toBe(true)
    const { returned, changed } = workDone(await run(op.sql))
    expect(returned + changed).toBeGreaterThan(0)
    expect(returned).toBeLessThanOrEqual(1)
    expect(changed).toBeLessThanOrEqual(2)
  })

  it.each(params.questions.map((q) => [q.id, q] as const))('question %s gets the same answer from both designs', async (_, q) => {
    expect(tablesIn(q.oltp.sql).every((t) => (OLTP_TABLES as readonly string[]).includes(t)), 'OLTP side uses operational tables').toBe(true)
    expect(tablesIn(q.star.sql).every((t) => (STAR_TABLES as readonly string[]).includes(t)), 'star side uses the star schema').toBe(true)
    expect(tablesIn(q.star.sql)[0]).toBe('fact_ride')
    const oltp = lastResultSet(await run(q.oltp.sql))!
    const star = lastResultSet(await run(q.star.sql))!
    expect(oltp.rows.length).toBeGreaterThan(1)
    expect(sameResult(star, { rows: oltp.rows }, true), `${JSON.stringify(oltp.rows)} vs ${JSON.stringify(star.rows)}`).toBe(true)
  })

  it('counts the two rows a finished ride writes in one transaction', async () => {
    const op = params.operations.find((o) => o.id === 'ride-ends')!
    expect(workDone(await run(op.sql))).toEqual({ returned: 0, changed: 2 })
  })

  it('reads every ride for an analytical question', async () => {
    expect(lastResultSet(await run(params.scopeSql))!.rows).toEqual([['60']])
  })

  it('finds the tables in a statement', () => {
    expect(tablesIn('SELECT * FROM rides AS r JOIN payments p ON p.ride_id = r.ride_id')).toEqual(['rides', 'payments'])
    expect(tablesIn('SELECT avg(extract(epoch FROM ended_at - started_at)) FROM rides')).toEqual(['rides'])
    expect(tablesIn("BEGIN; INSERT INTO rides VALUES (1); UPDATE bikes SET status = 'x'; COMMIT;")).toEqual(['rides', 'bikes'])
  })

  it('counts rows returned and rows changed', () => {
    expect(workDone([{ columns: [], rows: [], affected: 1 }, { columns: [], rows: [], affected: 2 }, { columns: ['a'], rows: [['1']] }])).toEqual({ returned: 1, changed: 3 })
  })
})
