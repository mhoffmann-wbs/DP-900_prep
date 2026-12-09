import { useState } from 'react'
import { useT } from '../i18n/lang'
import { freshDatabase } from './engine'
import { type SqlOutcome, runSql } from './run'
import { SqlEditor, SqlResults } from './SqlViews'

/**
 * An editable, runnable snippet for lessons. Every run uses a fresh copy of the
 * Brightspoke database, so a cell never sees what another cell (or an earlier
 * run) changed. Tests run the original SQL of every cell.
 */
export function SqlCell({ sql, rows }: { sql: string; rows?: number }) {
  const t = useT()
  const initial = sql.trim()
  const [code, setCode] = useState(initial)
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null)
  const [running, setRunning] = useState(false)

  async function run() {
    if (running) return
    setRunning(true)
    try {
      const db = await freshDatabase()
      try {
        setOutcome(await runSql(db, code))
      } finally {
        await db.close()
      }
    } catch (e) {
      setOutcome({ ok: false, error: t('sql.dbStartFailed', { message: (e as Error).message }) })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div translate="no" className="not-prose my-4 space-y-2">
      <SqlEditor value={code} onChange={setCode} onRun={run} rows={rows ?? Math.min(12, initial.split('\n').length + 1)} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={run} disabled={running} className="rounded bg-brand px-4 py-1 text-sm font-medium text-chalk disabled:opacity-50">
          {running ? t('sql.running') : t('sql.run')}
        </button>
        {code !== initial && (
          <button
            type="button"
            onClick={() => {
              setCode(initial)
              setOutcome(null)
            }}
            className="rounded border border-slate-300 px-4 py-1 text-sm"
          >
            {t('sql.reset')}
          </button>
        )}
      </div>
      {outcome && <SqlResults outcome={outcome} />}
    </div>
  )
}
