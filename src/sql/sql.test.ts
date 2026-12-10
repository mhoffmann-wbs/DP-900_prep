// The SQL runtime against the real seed database: seed integrity, the runner,
// result comparison, and every SQL artefact in the question bank.
import { describe, expect, it } from 'vitest'
import { ITEMS } from '../content/bank'
import examples from '../content/sql/examples.json'
import { UI } from '../i18n/ui'
import { DROPDOWN, SINGLE } from '../test/fixtures'
import { freshDatabase } from './engine'
import { lastResultSet, runSql, sameResult } from './run'
import { OLTP_TABLES, STAR_TABLES } from './seed'
import { checkArtefact, itemArtefacts } from './verify'

async function run(sql: string) {
  const db = await freshDatabase()
  try {
    return await runSql(db, sql)
  } finally {
    await db.close()
  }
}

const rowsOf = async (sql: string) => {
  const outcome = await run(sql)
  if (!outcome.ok) throw new Error(outcome.error)
  return lastResultSet(outcome.results)!.rows
}

describe('runSql', () => {
  it('counts the rows each statement changed, not a running total', async () => {
    const outcome = await run("BEGIN; UPDATE bikes SET status = 'x' WHERE bike_id < 3; INSERT INTO plans VALUES (9, 'Trial', 1); SELECT 1; DELETE FROM repairs WHERE repair_id = 1; COMMIT;")
    expect(outcome.ok && outcome.results.map((r) => r.affected)).toEqual([0, 2, 1, undefined, 1, 0])
  })
})

describe('seed database', () => {
  it('has every operational and star-schema table, with data', async () => {
    for (const table of [...OLTP_TABLES, ...STAR_TABLES]) expect(Number((await rowsOf(`SELECT count(*) FROM ${table}`))[0]![0]), table).toBeGreaterThan(0)
  })

  it('holds 60 rides, each paid once, and loads every ride into the fact table', async () => {
    expect(await rowsOf('SELECT count(*), count(DISTINCT rider_id) FROM rides')).toEqual([['60', '14']])
    expect(await rowsOf('SELECT count(*) FROM rides r JOIN payments p ON p.ride_id = r.ride_id')).toEqual([['60']])
    expect(await rowsOf('SELECT count(*), sum(amount) = (SELECT sum(amount) FROM payments) FROM fact_ride')).toEqual([['60', 't']])
  })

  it('keeps values in Postgres text form', async () => {
    expect(await rowsOf("SELECT stations.name, capacity, monthly_fee, joined_on FROM stations, plans, riders WHERE station_id = 1 AND plan_id = 2 AND rider_id = 1")).toEqual([
      ['Harbour Square', '24', '19.90', '2024-04-02'],
    ])
    expect(await rowsOf('SELECT started_at FROM rides WHERE ride_id = 1')).toEqual([['2026-09-01 07:00:00']])
    expect(await rowsOf('SELECT cost FROM repairs WHERE repair_id = 3')).toEqual([[null]])
  })
})

describe('runner', () => {
  it('returns every statement, with affected rows for changes', async () => {
    const outcome = await run("UPDATE bikes SET status = 'in service' WHERE status = 'in repair'; SELECT count(*) FROM bikes WHERE status = 'in repair'")
    expect(outcome).toEqual({ ok: true, results: [{ columns: [], rows: [], affected: 2 }, { columns: ['count'], rows: [['0']] }] })
  })

  it('reports errors and undoes the whole batch', async () => {
    const db = await freshDatabase()
    try {
      const outcome = await runSql(db, 'DELETE FROM repairs; SELECT nope FROM repairs')
      expect(outcome).toMatchObject({ ok: false, error: expect.stringContaining('"nope" does not exist') })
      expect(await runSql(db, 'SELECT count(*) FROM repairs')).toMatchObject({ results: [{ rows: [['6']] }] })
    } finally {
      await db.close()
    }
  })

  it('gives every copy the untouched seed', async () => {
    const db = await freshDatabase()
    await runSql(db, 'DROP TABLE repairs')
    await db.close()
    expect(await rowsOf('SELECT count(*) FROM repairs')).toEqual([['6']])
  })

  it('compares results with or without order', () => {
    const result = { columns: ['a'], rows: [['1'], ['2']] }
    expect(sameResult(result, { rows: [['2'], ['1']] }, false)).toBe(true)
    expect(sameResult(result, { rows: [['2'], ['1']] }, true)).toBe(false)
    expect(sameResult(result, { columns: ['b'], rows: [['1'], ['2']] }, false)).toBe(false)
  })
})

describe('SQL artefacts', () => {
  it('collects code dropdowns and items with a check', () => {
    const withCheck = { ...SINGLE, sql: { query: 'SELECT 1', rows: [['1']] } }
    expect(itemArtefacts([DROPDOWN, withCheck, { ...DROPDOWN, id: '2.1-009', code: true, tsql: true }])).toEqual([
      { source: '1.1-001', query: 'SELECT 1', expect: { rows: [['1']] } },
    ])
    const code = { ...DROPDOWN, code: true, template: 'SELECT {{1}} FROM {{2}}', blanks: [{ options: ['name', 'x', 'y'], answer: 'name' }, { options: ['stations', 'a', 'b'], answer: 'stations' }] }
    expect(itemArtefacts([code])[0]!.query).toBe('SELECT name FROM stations')
  })

  it('flags wrong results, unexpected success and failing queries', async () => {
    const check = (query: string, expected: object) => checkArtefact(freshDatabase, { source: 't', query, expect: expected })
    expect(await check('SELECT count(*) FROM stations', { rows: [['8']] })).toEqual([])
    expect((await check('SELECT count(*) FROM stations', { rows: [['9']] }))[0]).toMatch(/result differs/)
    expect((await check('SELECT 1', { error: 'syntax' }))[0]).toMatch(/but the query ran/)
    expect(await check('SELEC 1', { error: 'syntax error' })).toEqual([])
    expect((await check('SELECT nope FROM stations', {}))[0]).toMatch(/does not exist/)
  })

  it.each(itemArtefacts(ITEMS).map((a) => [a.source, a]))('%s matches the database', async (_, artefact) => {
    expect(await checkArtefact(freshDatabase, artefact)).toEqual([])
  })
})

describe('playground examples', () => {
  it.each(examples.map((e) => [e.id, e.sql]))('%s runs', async (id, sql) => {
    expect(await checkArtefact(freshDatabase, { source: id, query: sql, expect: {} })).toEqual([])
  })

  it.each(examples.map((e) => e.id))('%s has a button label in both languages', (id) => {
    expect(UI.en).toHaveProperty([`sql.pg.example.${id}`])
    expect(UI.de).toHaveProperty([`sql.pg.example.${id}`])
  })
})
