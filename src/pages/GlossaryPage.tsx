import { useMemo, useState } from 'react'
import { LEARNER_GLOSSARY, isWebSource, type GlossaryEntry } from '../content/glossary'
import { useT } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'

/** The page's filter groups, mapped from glossary kinds. */
const GROUPS: { id: string; label: UiKey; kinds: GlossaryEntry['kind'][] }[] = [
  {
    id: 'product',
    label: 'glossary.kind.product',
    kinds: ['product', 'feature'],
  },
  { id: 'concept', label: 'glossary.kind.concept', kinds: ['concept'] },
  { id: 'role', label: 'glossary.kind.role', kinds: ['role'] },
  {
    id: 'exam',
    label: 'glossary.kind.exam',
    kinds: ['exam-term', 'exam-phrase'],
  },
]

const fold = (s: string) => s.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '')

const byGerman = (a: GlossaryEntry, b: GlossaryEntry) => a.de.localeCompare(b.de, 'de', { sensitivity: 'base' })

function matches(e: GlossaryEntry, query: string) {
  if (!query) return true
  const q = fold(query)
  return [e.de, e.en, ...e.variants].some((text) => fold(text).includes(q))
}

export default function GlossaryPage() {
  const t = useT()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('')

  const shown = useMemo(() => {
    const kinds = GROUPS.find((g) => g.id === group)?.kinds
    return LEARNER_GLOSSARY.filter((e) => (!kinds || kinds.includes(e.kind)) && matches(e, query.trim())).sort(byGerman)
  }, [query, group])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('glossary.title')}</h1>
      <p className="text-slate-600">{t('glossary.intro')}</p>
      <p className="text-sm text-slate-600">
        <span aria-hidden="true" className="mr-1 text-brand">
          ◆
        </span>
        {t('glossary.markerLegend')}
      </p>

      <div className="flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <label className="flex min-w-0 flex-col gap-1 text-sm">
          {t('glossary.search')}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('glossary.searchPlaceholder')}
            className="w-64 max-w-full rounded border border-slate-300 bg-white px-2 py-1"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t('glossary.kind')}
          <select value={group} onChange={(e) => setGroup(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1">
            <option value="">{t('glossary.kind.all')}</option>
            {GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {t(g.label)}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-slate-500" aria-live="polite">
          {t('glossary.count', {
            count: shown.length,
            total: LEARNER_GLOSSARY.length,
          })}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="text-slate-500">{t('glossary.none')}</p>
      ) : (
        <div tabIndex={0} className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t('glossary.col.de')}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t('glossary.col.en')}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t('glossary.col.note')}
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  {t('glossary.col.source')}
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 align-top last:border-0">
                  <td lang="de" className="px-3 py-2">
                    {e.article && <span className="text-slate-500">{e.article} </span>}
                    <span className="font-medium">{e.de}</span>
                    {e.status === 'decided' && (
                      <span className="ml-1 text-brand" title={t('glossary.ownTranslation')}>
                        <span aria-hidden="true">◆</span>
                        <span className="sr-only">({t('glossary.ownTranslation')})</span>
                      </span>
                    )}
                  </td>
                  <td lang="en" className="px-3 py-2">
                    {e.en}
                  </td>
                  <td lang="de" className="px-3 py-2 text-slate-600">
                    {e.note}
                    {e.variants.length > 0 && (
                      <span className="block text-slate-500">
                        {t('glossary.alsoCalled', {
                          terms: e.variants.join(' · '),
                        })}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <ul className="space-y-1">
                      {e.sources.map((s, i) =>
                        isWebSource(s.url) ? (
                          <li key={s.url}>
                            <a href={s.url} target="_blank" rel="noreferrer" title={s.quote} className="text-brand underline">
                              {t('glossary.source', { n: i + 1 })}
                            </a>
                          </li>
                        ) : (
                          <li key={s.url} title={s.quote} className="text-slate-600">
                            {t('glossary.terminology')}
                          </li>
                        ),
                      )}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
