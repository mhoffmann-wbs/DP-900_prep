// Lesson content tests: structure, coverage of the study guide's bullets,
// service references that resolve to the catalog, and SQL cells that run
// against the Brightspoke seed database.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { freshDatabase } from '../sql/engine'
import { checkArtefact } from '../sql/verify'
import { GROUP_BY_ID } from './blueprint'
import { LESSONS, REQUIRED_SECTIONS, sqlCellsIn } from './lessons'
import { SERVICE_BY_ID } from './services'

// Read the raw MDX from disk: the MDX plugin would compile a `?raw` import.
const dir = join(import.meta.dirname, 'lessons')
const SOURCES = Object.fromEntries(
  readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => [f.replace(/\.mdx$/, ''), readFileSync(join(dir, f), 'utf8')]),
)

describe.each(Object.entries(SOURCES))('lesson %s', (fileId, source) => {
  const lesson = LESSONS.get(fileId)
  const group = GROUP_BY_ID.get(fileId)

  it('is named after its group and covers every bullet', () => {
    expect(lesson, `${fileId}.mdx must export meta with groupId '${fileId}'`).toBeDefined()
    expect(group, `no objective group ${fileId}`).toBeDefined()
    expect([...lesson!.meta.objectivesCovered].sort()).toEqual(group!.objectives.map((o) => o.id).sort())
  })

  it('has the required sections in order', () => {
    const positions = REQUIRED_SECTIONS.map((heading) => source.indexOf(`\n${heading}\n`))
    expect(
      REQUIRED_SECTIONS.filter((_, i) => positions[i]! < 0),
      'missing sections',
    ).toEqual([])
    expect([...positions].sort((x, y) => x - y), 'sections out of order').toEqual(positions)
  })

  it('has a Key concepts sub-heading for each bullet', () => {
    const start = source.indexOf('\n## Key concepts\n')
    const section = source.slice(start, source.indexOf('\n## ', start + 1))
    expect(section.match(/\n### /g)?.length ?? 0).toBeGreaterThanOrEqual(group!.objectives.length)
  })

  it('lists services that exist in the catalog', () => {
    const ids = [...source.matchAll(/<Services ids=\{\[([^\]]*)\]\}/g)].flatMap((m) => [...m[1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]!))
    expect(ids.length, 'the Azure services section needs a <Services ids={[...]} /> list').toBeGreaterThan(0)
    expect(ids.filter((id) => !SERVICE_BY_ID.has(id))).toEqual([])
  })

  it.each(sqlCellsIn(source).map((cell, i) => [i + 1, cell] as const))('SQL cell %i runs on the seed database', async (n, cell) => {
    expect(cell.sql, 'a SqlCell needs sql={`…`}').not.toBe('')
    expect(await checkArtefact(freshDatabase, { source: `${fileId} cell ${n}`, query: cell.sql, expect: cell.error ? { error: cell.error } : {} })).toEqual([])
  })
})

it('finds the SQL in lesson cells', () => {
  expect(sqlCellsIn('Text\n\n<SqlCell sql={`\nSELECT 1;\n`} />\n\n<SqlCell error="syntax" sql={`SELEC 2`} rows={3} />')).toEqual([
    { sql: 'SELECT 1;', error: undefined },
    { sql: 'SELEC 2', error: 'syntax' },
  ])
})

it('every objective group has a lesson', () => {
  expect([...GROUP_BY_ID.keys()].filter((id) => !LESSONS.has(id))).toEqual([])
})
