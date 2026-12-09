import { Link } from 'react-router'
import { DOMAINS, EXAM_FORMAT, MOCK, SOURCES, allocateItems, groupsOf } from '../content/blueprint'
import { formatNumber, useLang, useT } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'
import { useCatalog } from '../i18n/catalog'

const PILLARS: { to: string; title: UiKey; text: UiKey }[] = [
  { to: '/learn', title: 'learn.home.pillar.learn.title', text: 'learn.home.pillar.learn.text' },
  { to: '/practice', title: 'learn.home.pillar.check.title', text: 'learn.home.pillar.check.text' },
  { to: '/explore', title: 'learn.home.pillar.explore.title', text: 'learn.home.pillar.explore.text' },
]

export default function HomePage() {
  const t = useT()
  const cat = useCatalog()
  const lang = useLang()
  const mockItems = allocateItems()
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Microsoft Azure Data Fundamentals (DP-900)</h1>
        <p className="text-lg text-slate-700">
          {t('learn.home.intro', {
            minutes: EXAM_FORMAT.minutes,
            min: EXAM_FORMAT.minItems,
            max: EXAM_FORMAT.maxItems,
            scaleMin: EXAM_FORMAT.scaleMin,
            scaleMax: formatNumber(lang, EXAM_FORMAT.scaleMax),
            pass: EXAM_FORMAT.passScore,
          })}
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {PILLARS.map((p) => (
          <Link key={p.to} to={p.to} className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand">
            <h2 className="text-lg font-semibold text-brand-dark">{t(p.title)}</h2>
            <p className="mt-1 text-sm text-slate-600">{t(p.text, { items: MOCK.items })}</p>
          </Link>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">{t('learn.home.skills')}</h2>
        <p className="text-sm text-slate-600">
          {t('learn.home.weights', { items: MOCK.items })}{' '}
          <a href={SOURCES.studyGuideUrl} className="underline">
            {t('learn.home.studyGuide')}
          </a>
        </p>
        {DOMAINS.map((d) => (
          <details key={d.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <summary className="flex cursor-pointer justify-between gap-4 font-semibold">
              <span>
                {t('learn.home.domain', { id: d.id, title: cat.domain(d).title })}
              </span>
              <span className="shrink-0 font-normal text-slate-500">
                {t('learn.home.domainWeight', { min: d.weight.min, max: d.weight.max, count: mockItems.get(d.id) ?? 0 })}
              </span>
            </summary>
            <ul className="mt-2 space-y-2 text-sm">
              {groupsOf(d.id).map((g) => (
                <li key={g.id}>
                  <Link to={`/learn/${g.id}`} className="font-medium text-brand-dark hover:underline">
                    {g.id} {cat.group(g).title}
                  </Link>
                  <ul className="ml-4 list-disc text-slate-600">
                    {cat.group(g).objectives.map((o) => (
                      <li key={o.id}>{o.text}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </section>
    </div>
  )
}
