import { Link } from 'react-router'
import { useT } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'

// One entry per Explore tool, added as each gets built (PLAN.md §6). Titles and blurbs live in src/i18n/strings/learn.ts.
const TOOLS: { to: string; title: UiKey; text: UiKey }[] = [
  { to: '/explore/sql', title: 'learn.explore.sql.title', text: 'learn.explore.sql.text' },
  { to: '/exercises', title: 'learn.explore.exercises.title', text: 'learn.explore.exercises.text' },
  { to: '/explore/sims', title: 'learn.explore.sims.title', text: 'learn.explore.sims.text' },
  { to: '/explore/drills', title: 'learn.explore.drills.title', text: 'learn.explore.drills.text' },
  { to: '/explore/walkthroughs', title: 'learn.explore.walkthroughs.title', text: 'learn.explore.walkthroughs.text' },
]

export default function ExplorePage() {
  const t = useT()
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('learn.explore.title')}</h1>
      <p className="text-slate-600">{t('learn.explore.intro')}</p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((tool) => (
          <li key={tool.to} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">
              <Link to={tool.to} className="text-brand-dark underline-offset-2 hover:underline">
                {t(tool.title)}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t(tool.text)}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
