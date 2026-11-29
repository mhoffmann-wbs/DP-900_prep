import { useId } from 'react'
import type { SqlOutcome, StatementResult } from './run'

/**
 * A plain SQL text area: Ctrl+Enter or Cmd+Enter runs. Tab keeps its normal job of moving focus.
 * It grows with its content (lines wrap on phones); `rows` is the fallback where field-sizing isn't supported.
 */
export function SqlEditor({ value, onChange, onRun, rows = 6, label = 'SQL' }: { value: string; onChange: (sql: string) => void; onRun: () => void; rows?: number; label?: string }) {
  const hint = useId()
  return (
    <div>
      <textarea
        aria-label={label}
        aria-describedby={hint}
        value={value}
        rows={rows}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            onRun()
          }
        }}
        className="block max-h-[70vh] w-full resize-y rounded-lg bg-code p-3 font-mono text-sm leading-relaxed text-chalk [field-sizing:content]"
      />
      <p id={hint} className="mt-1 hidden text-xs text-slate-500 sm:block">
        <kbd className="rounded border border-slate-300 px-1 font-mono">Ctrl</kbd>+<kbd className="rounded border border-slate-300 px-1 font-mono">Enter</kbd> runs the SQL.
      </p>
    </div>
  )
}

/** Every statement's result: a table for queries, a line for changes, or the error. */
export function SqlResults({ outcome }: { outcome: SqlOutcome }) {
  if (!outcome.ok)
    return (
      <p role="alert" className="rounded-lg border-2 border-red-600 bg-red-50 p-3 font-mono text-sm text-red-700">
        ERROR: {outcome.error}
      </p>
    )
  if (outcome.results.length === 0) return <p className="text-sm text-slate-500">Nothing to run.</p>
  return (
    <div className="space-y-3" aria-live="polite">
      {outcome.results.map((r, i) => (
        <ResultTable key={i} result={r} />
      ))}
    </div>
  )
}

/** Wide results scroll inside their box, never the page. */
const MAX_ROWS = 200

export function ResultTable({ result }: { result: StatementResult }) {
  if (result.columns.length === 0)
    return (
      <p className="text-sm text-slate-600">
        Done{result.affected ? `: ${result.affected} row${result.affected === 1 ? '' : 's'} affected` : ''}.
      </p>
    )
  const shown = result.rows.slice(0, MAX_ROWS)
  return (
    <div>
      <div tabIndex={0} className="max-h-96 overflow-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left font-mono text-sm">
          <thead className="sticky top-0 bg-slate-100">
            <tr>
              {result.columns.map((c, i) => (
                <th key={i} scope="col" className="whitespace-nowrap px-3 py-1 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={i} className="border-t border-slate-100">
                {row.map((cell, j) => (
                  <td key={j} className="whitespace-nowrap px-3 py-1">
                    {cell === null ? <span className="italic text-slate-500">NULL</span> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {result.rows.length} row{result.rows.length === 1 ? '' : 's'}
        {result.rows.length > MAX_ROWS ? `, first ${MAX_ROWS} shown` : ''}
      </p>
    </div>
  )
}
