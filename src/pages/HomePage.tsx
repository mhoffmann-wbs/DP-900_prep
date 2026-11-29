import { Link } from 'react-router'
import { DOMAINS, EXAM_FORMAT, MOCK, SOURCES, allocateItems, groupsOf } from '../content/blueprint'

const PILLARS = [
  { to: '/learn', title: 'Learn', text: 'One plain-language lesson per objective group, built around Brightspoke, a city e-bike sharing service, plus a cheat sheet and an exam-day guide.' },
  { to: '/practice', title: 'Check', text: `Practice questions in Microsoft’s formats with full explanations, flashcards, and a timed ${MOCK.items}-question mock exam.` },
  { to: '/explore', title: 'Explore', text: 'A real SQL database in your browser with graded exercises, concept simulators, “which service?” drills and optional Azure and Fabric walkthroughs.' },
]

export default function HomePage() {
  const mockItems = allocateItems()
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Microsoft Azure Data Fundamentals (DP-900)</h1>
        <p className="text-lg text-slate-700">
          A free self-study course for the exam: {EXAM_FORMAT.minutes} minutes, typically {EXAM_FORMAT.minItems}–{EXAM_FORMAT.maxItems}{' '}
          questions, scored {EXAM_FORMAT.scaleMin}–{EXAM_FORMAT.scaleMax.toLocaleString('en')}, {EXAM_FORMAT.passScore} to pass. No database
          experience and no Azure account needed.
        </p>
      </section>
      <section className="grid gap-4 sm:grid-cols-3">
        {PILLARS.map((p) => (
          <Link key={p.to} to={p.to} className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand">
            <h2 className="text-lg font-semibold text-brand-dark">{p.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{p.text}</p>
          </Link>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">The skills measured</h2>
        <p className="text-sm text-slate-600">
          Weights are Microsoft’s ranges; question counts are this app’s {MOCK.items}-question mock exam.{' '}
          <a href={SOURCES.studyGuideUrl} className="underline">
            Official study guide (skills measured as of July 21, 2026)
          </a>
        </p>
        {DOMAINS.map((d) => (
          <details key={d.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <summary className="flex cursor-pointer justify-between gap-4 font-semibold">
              <span>
                Domain {d.id}: {d.title}
              </span>
              <span className="shrink-0 font-normal text-slate-500">
                {d.weight.min}–{d.weight.max}% · {mockItems.get(d.id)} questions
              </span>
            </summary>
            <ul className="mt-2 space-y-2 text-sm">
              {groupsOf(d.id).map((g) => (
                <li key={g.id}>
                  <Link to={`/learn/${g.id}`} className="font-medium text-brand-dark hover:underline">
                    {g.id} {g.title}
                  </Link>
                  <ul className="ml-4 list-disc text-slate-600">
                    {g.objectives.map((o) => (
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
