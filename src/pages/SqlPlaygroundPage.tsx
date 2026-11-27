import { type RefObject, useEffect, useRef, useState } from 'react'
import type { PGliteInterface } from '@electric-sql/pglite'
import examples from '../content/sql/examples.json'
import { freshDatabase } from '../sql/engine'
import { type SqlOutcome, runSql } from '../sql/run'
import { OLTP_TABLES, STAR_TABLES } from '../sql/seed'
import { SqlEditor, SqlResults } from '../sql/SqlViews'

interface TableInfo {
  name: string
  kind: 'table' | 'view'
  columns: { name: string; type: string }[]
}

const SCHEMA_QUERY = `SELECT c.table_name, t.table_type, c.column_name, c.data_type
FROM information_schema.columns AS c
JOIN information_schema.tables AS t ON t.table_schema = c.table_schema AND t.table_name = c.table_name
WHERE c.table_schema = 'public'
ORDER BY c.table_name, c.ordinal_position`

const TEACHING_ORDER: string[] = [...OLTP_TABLES, ...STAR_TABLES]
const rank = (name: string) => (TEACHING_ORDER.includes(name) ? TEACHING_ORDER.indexOf(name) : TEACHING_ORDER.length)

/** Tables and views as the database reports them, so tables a learner creates show up too. */
async function readSchema(db: PGliteInterface): Promise<TableInfo[]> {
  const outcome = await runSql(db, SCHEMA_QUERY)
  if (!outcome.ok) return []
  const tables = new Map<string, TableInfo>()
  for (const [table, type, column, dataType] of outcome.results[0]!.rows as string[][]) {
    const info = tables.get(table!) ?? { name: table!, kind: type === 'VIEW' ? 'view' : 'table', columns: [] }
    info.columns.push({ name: column!, type: dataType! })
    tables.set(table!, info)
  }
  return [...tables.values()].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))
}

/** Swaps a fresh copy of the seed database into `db`, closing the old one. */
async function connect(db: RefObject<PGliteInterface | null>, onSchema: (schema: TableInfo[]) => void, onStatus: (status: 'ready' | 'failed') => void) {
  try {
    const next = await freshDatabase()
    await db.current?.close()
    db.current = next
    onSchema(await readSchema(next))
    onStatus('ready')
  } catch {
    onStatus('failed')
  }
}

export default function SqlPlaygroundPage() {
  // One database for the whole session, so a CREATE in one run is there for the next.
  const db = useRef<PGliteInterface | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [code, setCode] = useState(examples[0]!.sql)
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null)
  const [schema, setSchema] = useState<TableInfo[]>([])
  const [running, setRunning] = useState(false)

  // Runs after mount only, so the effect never sets state synchronously; Reset shows "loading" first.
  useEffect(() => {
    void connect(db, setSchema, setStatus)
    return () => {
      void db.current?.close()
      db.current = null
    }
  }, [])

  async function run() {
    if (!db.current || running) return
    setRunning(true)
    setOutcome(await runSql(db.current, code))
    setSchema(await readSchema(db.current))
    setRunning(false)
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold">SQL playground</h1>
        <p className="text-slate-600">
          A real PostgreSQL database running in your browser, filled with Brightspoke's rides, riders, stations and payments. Nothing leaves
          your device. Change anything you like: <strong>Reset database</strong> brings back the original data.
        </p>
        <p className="text-xs text-slate-500">
          Microsoft's databases use their own SQL dialect, Transact-SQL (T-SQL). The basic statements DP-900 covers (SELECT, INSERT,
          UPDATE, DELETE, CREATE, ALTER, DROP, joins and views) look the same in both; a few details differ, for example T-SQL uses TOP where
          PostgreSQL uses LIMIT.
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
        <section className="min-w-0 space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">
            {examples.map((ex) => (
              <button
                key={ex.title}
                type="button"
                onClick={() => {
                  setCode(ex.sql)
                  setOutcome(null)
                }}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs hover:border-brand"
              >
                {ex.title}
              </button>
            ))}
          </div>
          <SqlEditor value={code} onChange={setCode} onRun={run} rows={8} />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={run}
              disabled={status !== 'ready' || running}
              className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-50"
            >
              {running ? 'Running…' : 'Run'}
            </button>
            <button
              type="button"
              onClick={() => {
                setOutcome(null)
                setStatus('loading')
                void connect(db, setSchema, setStatus)
              }}
              disabled={status === 'loading'}
              className="rounded border border-slate-300 px-4 py-2 disabled:opacity-50"
            >
              Reset database
            </button>
            {status === 'loading' && <span className="text-sm text-slate-500">Loading the database…</span>}
            {status === 'failed' && (
              <span role="alert" className="text-sm text-red-700">
                The database couldn't start in this browser.
              </span>
            )}
          </div>
          {outcome && <SqlResults outcome={outcome} />}
        </section>

        <aside aria-label="Tables" className="space-y-2">
          <h2 className="font-semibold">Tables</h2>
          {schema.map((t) => (
            <details key={t.name} className="rounded border border-slate-200 bg-white px-3 py-1 text-sm">
              <summary className="cursor-pointer font-mono">
                {t.name}
                {t.kind === 'view' && <span className="ml-1 font-sans text-xs text-slate-500">(view)</span>}
              </summary>
              <ul className="mt-1 space-y-0.5 pb-1">
                {t.columns.map((c) => (
                  <li key={c.name} className="flex justify-between gap-2 font-mono text-xs">
                    <span>{c.name}</span>
                    <span className="text-slate-500">{c.type}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </aside>
      </div>
    </div>
  )
}
