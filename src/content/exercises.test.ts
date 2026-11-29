// SQL exercise content tests: each file parses and belongs to its group, the
// prompt names every column the result needs, and on the real seed database
// every model solution passes its own check while the starter does not.
import { describe, expect, it } from 'vitest'
import { checkExercise } from '../exercises/check'
import { freshDatabase } from '../sql/engine'
import { GROUP_BY_ID } from './blueprint'
import { EXERCISES, EXERCISE_BY_ID, EXERCISE_FILES } from './exercises'
import { exerciseFileSchema } from './schema'

const check = (id: string, sql: string) => checkExercise(EXERCISE_BY_ID.get(id)!, sql, freshDatabase)

describe('exercise files', () => {
  it.each(Object.entries(EXERCISE_FILES))('%s.json parses and belongs to its group', (fileId, data) => {
    const group = GROUP_BY_ID.get(fileId)
    expect(group, `no objective group ${fileId}`).toBeDefined()
    const parsed = exerciseFileSchema.safeParse(data)
    expect(parsed.success, parsed.error?.message).toBe(true)
    for (const [i, ex] of (parsed.data ?? []).entries()) {
      expect(ex.groupId).toBe(fileId)
      expect(ex.id, 'ids are numbered e1, e2, … in file order').toBe(`${fileId}-e${i + 1}`)
      for (const o of ex.objectives) expect(group!.objectives.some((b) => b.id === o), `${ex.id}: unknown bullet ${o}`).toBe(true)
    }
  })

  it('has unique titles', () => {
    const titles = EXERCISES.map((e) => e.title)
    expect(titles.filter((t, i) => titles.indexOf(t) !== i)).toEqual([])
  })
})

describe.each(EXERCISES.map((ex) => [ex.id, ex] as const))('exercise %s', (_, ex) => {
  it('passes with the model solution and fails with the starter', async () => {
    const solved = await checkExercise(ex, ex.solution, freshDatabase)
    expect(solved.problems).toEqual([])
    expect(solved.expected!.rows.length, 'the expected result has rows').toBeGreaterThan(0)
    expect((await checkExercise(ex, ex.starter, freshDatabase)).passed, 'the starter already passes').toBe(false)
  })

  it('names every result column in the prompt, and sorts when order is checked', async () => {
    const { expected } = await checkExercise(ex, ex.solution, freshDatabase)
    const named = ex.check.kind === 'query' ? expected!.columns : []
    expect(named.filter((c) => !ex.prompt.includes(`\`${c}\``)), 'columns missing from the prompt').toEqual([])
    const sorted = ex.check.kind === 'query' ? ex.solution : ex.check.query
    expect(!ex.check.ordered || /ORDER BY/i.test(sorted), 'an ordered check needs ORDER BY').toBe(true)
  })
})

describe('checkExercise', () => {
  it('reports an error, an empty answer and SQL that returns no rows', async () => {
    expect((await check('2.1-e1', 'SELEC name FROM stations')).problems[0]).toMatch(/^Your SQL stopped with an error: syntax error/)
    expect((await check('2.1-e1', '  ')).problems).toEqual(['There is no SQL to check yet.'])
    expect((await check('2.1-e1', "UPDATE stations SET capacity = 1 WHERE station_id = 99")).problems[0]).toMatch(/returned no rows/)
  })

  it('names the columns, then the row count, then a missing row, then the order', async () => {
    expect((await check('2.1-e1', "SELECT name FROM stations WHERE district = 'Harbourside'")).problems).toEqual([
      'Your result has the columns name, but the task asks for name, capacity.',
    ])
    expect((await check('2.1-e1', 'SELECT name, capacity FROM stations')).problems).toEqual(['Your result has 8 rows, but 3 are expected.'])
    expect((await check('2.1-e1', "SELECT name, capacity FROM stations WHERE district IN ('Harbourside', 'Millbrook') AND capacity < 24 ORDER BY capacity DESC")).problems).toEqual([
      "The row (Harbour Square, 24) is missing, and (Old Mill Lane, 16) shouldn't be there.",
    ])
    expect((await check('2.1-e1', "SELECT name, capacity FROM stations WHERE district = 'Harbourside' ORDER BY capacity")).problems).toEqual([
      'Your result has the right rows, but in a different order. Check the ORDER BY.',
    ])
  })

  it('says when the check query fails after the learner SQL', async () => {
    expect((await check('2.1-e9', 'SELECT 1')).problems).toEqual(['Your SQL ran, but then the check query failed: relation "station_starts" does not exist'])
  })

  it('grades a change by the check query, so any correct statement passes', async () => {
    expect((await check('2.1-e5', "UPDATE bikes SET status = 'in service' WHERE bike_id IN (3)")).passed).toBe(true)
    const report = await check('2.1-e5', "UPDATE bikes SET status = 'in service'")
    expect(report.problems).toEqual(["The row (10, in repair) is missing, and (10, in service) shouldn't be there."])
  })

  it('counts the repeats a missing DISTINCT leaves in', async () => {
    const report = await check('2.1-e2', "SELECT r.first_name, r.last_name FROM rides d JOIN riders r ON r.rider_id = d.rider_id WHERE d.start_station_id = 2 ORDER BY 2")
    expect(report.problems).toEqual(['Your result has 8 rows, but 7 are expected.'])
  })
})
