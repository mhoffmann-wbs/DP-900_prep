import { useT } from '../i18n/lang'
import { percent, type ScoreRow } from './results'
import { useCatalog } from '../i18n/catalog'

/** Points and percentage per row (domain or objective). */
export function ScoreTable({ rows, heading }: { rows: readonly ScoreRow[]; heading: string }) {
  const t = useT()
  const cat = useCatalog()
  return (
    <table className="w-full max-w-2xl text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-left text-slate-500">
          <th className="py-1 font-medium">{heading}</th>
          <th className="py-1 text-right font-medium">{t('quiz.score.points')}</th>
          <th className="py-1 text-right font-medium">{t('quiz.score.percent')}</th>
        </tr>
      </thead>
      <tbody>
        {rows
          .filter((r) => r.possible > 0)
          .map((r) => (
            <tr key={r.id} className="border-b border-slate-100">
              <td className="py-1 pr-2">
                {r.id}. {cat.title(r.id) ?? r.label}
              </td>
              <td className="py-1 text-right font-mono">
                {r.earned}/{r.possible}
              </td>
              <td className="py-1 text-right font-mono">{t('quiz.percent', { n: percent(r.earned, r.possible) })}</td>
            </tr>
          ))}
      </tbody>
    </table>
  )
}
