import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { Inline } from '../components/Inline'
import { DOMAINS, DOMAIN_BY_ID, GROUPS, GROUP_BY_ID, MODULE_BY_ID, groupsOf } from '../content/blueprint'
import { ITEMS } from '../content/bank'
import { DRILL_DECKS } from '../content/drills'
import { EXERCISES } from '../content/exercises'
import { CARDS } from '../content/flashcards'
import { SIMS, simGroups } from '../content/sims'
import { LESSONS, lessonIn } from '../content/lessons'
import { WALKTHROUGHS } from '../content/walkthroughs'
import { lessonComponents } from '../lessons/components'
import { EnglishOnly } from '../components/EnglishOnly'
import { useLang, useT } from '../i18n/lang'
import { setLessonRead, useProgress } from '../progress/store'
import { useCatalog } from '../i18n/catalog'

export default function LearnPage() {
  const { groupId } = useParams()
  return groupId ? <LessonView key={groupId} groupId={groupId} /> : <LessonIndex />
}

function LessonIndex() {
  const { lessonsRead } = useProgress()
  const t = useT()
  const cat = useCatalog()
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('learn.index.title')}</h1>
      <p className="text-slate-600">
        {t('learn.index.intro', { read: lessonsRead.length, total: LESSONS.size })}
      </p>
      {DOMAINS.map((d) => (
        <section key={d.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">
            {t('learn.index.domain', { id: d.id, title: cat.domain(d).title })}{' '}
            <span className="font-normal text-slate-500">{t('learn.index.weight', { min: d.weight.min, max: d.weight.max })}</span>
          </h2>
          <ul className="mt-2 space-y-1">
            {groupsOf(d.id).map((g) => (
              <li key={g.id} className="flex items-baseline gap-2 text-sm">
                <span className="w-4 shrink-0" aria-label={lessonsRead.includes(g.id) ? t('learn.index.read') : undefined}>
                  {lessonsRead.includes(g.id) ? '✓' : ''}
                </span>
                {LESSONS.has(g.id) ? (
                  <Link to={`/learn/${g.id}`} className="text-brand-dark hover:underline">
                    {g.id} {cat.group(g).title}
                  </Link>
                ) : (
                  <span className="text-slate-500">
                    {g.id} {cat.group(g).title} {t('learn.index.comingSoon')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function LessonView({ groupId }: { groupId: string }) {
  const { lessonsRead, exercises: exercisesDone } = useProgress()
  const t = useT()
  const cat = useCatalog()
  const group = GROUP_BY_ID.get(groupId)
  const found = lessonIn(useLang(), groupId)
  const lesson = found?.lesson
  const englishOnly = found !== undefined && !found.translated
  // The navigation sits at the bottom of the page, so start each lesson at the top
  // (the view is keyed by group, so this runs once per lesson).
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  if (!group) {
    return (
      <p>
        {t('learn.lesson.notFound')}{' '}
        <Link to="/learn" className="underline">
          {t('learn.lesson.backToLearn')}
        </Link>
      </p>
    )
  }
  const domain = cat.domain(DOMAIN_BY_ID.get(group.domainId)!)
  const read = lessonsRead.includes(groupId)
  const practiceCount = ITEMS.filter((i) => i.groupId === groupId).length
  const cardCount = CARDS.filter((c) => c.id.startsWith(`${groupId}-`)).length
  const drills = DRILL_DECKS.filter((d) => d.groups.includes(groupId))
  const exercises = EXERCISES.filter((e) => e.groupId === groupId)

  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm text-slate-500">
          <Link to="/learn" className="hover:underline">
            {t('learn.lesson.crumbLearn')}
          </Link>{' '}
          {t('learn.lesson.crumbDomain', { id: domain.id, title: domain.title })}
        </p>
        <h1 className="text-3xl font-bold">
          {group.id} {cat.group(group).title}
        </h1>
        {lesson && (
          <p className="text-sm text-slate-600">
            {t('learn.lesson.checked', { date: lesson.meta.updated })}
            {englishOnly && <EnglishOnly />}
          </p>
        )}
      </header>

      {lesson ? (
        <>
          <p className="rounded-lg border-l-4 border-brand bg-white p-4">
            <strong>{t('learn.lesson.inShort')}</strong>{' '}
            <span lang={englishOnly ? 'en' : undefined}>
              <Inline text={lesson.meta.tldr} />
            </span>
          </p>
          <div className="prose max-w-none prose-a:text-brand-dark prose-code:before:content-none prose-code:after:content-none" lang={englishOnly ? 'en' : undefined}>
            <lesson.Content components={lessonComponents} />
          </div>
        </>
      ) : (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">{t('learn.lesson.comingSoon')}</p>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{t('learn.lesson.studyGuide')}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {cat.group(group).objectives.map((o) => (
              <li key={o.id}>{o.text}</li>
            ))}
          </ul>
          <h2 className="mt-4 font-semibold">{t('learn.lesson.modules')}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {group.modules.map((id) => {
              const m = cat.module(MODULE_BY_ID.get(id)!)
              return (
                <li key={id}>
                  <a href={m.url} target="_blank" rel="noreferrer" className="text-brand-dark underline">
                    {m.title}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{t('learn.lesson.sources')}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {lesson?.meta.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer" className="text-brand-dark underline">
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {exercises.length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{t('learn.lesson.exercises')}</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {exercises.map((e) => (
              <li key={e.id}>
                <span className="inline-block w-4">{exercisesDone[e.id]?.solvedAt ? '✓' : ''}</span>
                <Link to={`/exercises/${e.id}`} className="text-brand-dark underline">
                  {e.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="flex flex-wrap items-center gap-3">
        {lesson && (
          <button
            onClick={() => setLessonRead(groupId, !read)}
            translate="no"
            className={`rounded px-4 py-2 font-medium ${read ? 'border border-brand text-brand-dark' : 'bg-brand text-chalk'}`}
          >
            {read ? t('learn.lesson.markedRead') : t('learn.lesson.markRead')}
          </button>
        )}
        {practiceCount > 0 && (
          <Link to={`/practice?objective=${groupId}`} className="rounded border px-4 py-2">
            {t('learn.lesson.practise', { count: practiceCount })}
          </Link>
        )}
        {practiceCount > 0 && (
          <Link to={`/questions?objective=${groupId}`} className="rounded border px-4 py-2">
            {t('learn.lesson.browse')}
          </Link>
        )}
        {cardCount > 0 && (
          <Link to={`/flashcards/review?objective=${groupId}`} className="rounded border px-4 py-2">
            {t('learn.lesson.flashcards', { count: cardCount })}
          </Link>
        )}
        {SIMS.filter((s) => simGroups(s).includes(groupId)).map((s) => (
          <Link key={s.id} to={`/explore/sims/${s.id}`} className="rounded border px-4 py-2">
            {t('learn.lesson.simulator', { title: s.title })}
          </Link>
        ))}
        {drills.map((d) => (
          <Link key={d.id} to={`/explore/drills/${d.id}`} className="rounded border px-4 py-2">
            {t('learn.lesson.drill', { title: d.title })}
          </Link>
        ))}
        {WALKTHROUGHS.filter((w) => w.meta.groups.includes(groupId)).map(({ meta }) => (
          <Link key={meta.id} to={`/explore/walkthroughs/${meta.id}`} className="rounded border px-4 py-2">
            {t('learn.lesson.walkthrough', { title: meta.title })}
          </Link>
        ))}
      </footer>

      <LessonNav groupId={groupId} />
    </article>
  )
}

/** Previous and next lesson in study-guide order, skipping groups without a lesson yet. */
function LessonNav({ groupId }: { groupId: string }) {
  const t = useT()
  const cat = useCatalog()
  const order = GROUPS.map((g) => g.id).filter((id) => LESSONS.has(id) || id === groupId)
  const index = order.indexOf(groupId)
  const prev = order[index - 1]
  const next = order[index + 1]
  const card = (id: string, label: string, align: string) => (
    <Link to={`/learn/${id}`} className={`flex-1 rounded-lg border border-slate-200 bg-white p-4 hover:border-brand ${align}`}>
      <span className="block text-xs text-slate-500">{label}</span>
      <span className="font-medium text-brand-dark">
        {id} {cat.title(id)}
      </span>
    </Link>
  )
  return (
    <nav aria-label={t('learn.lesson.navLabel')} className="flex gap-3 border-t border-slate-200 pt-6">
      {prev && card(prev, t('learn.lesson.prev'), '')}
      {next && card(next, t('learn.lesson.next'), 'ml-auto text-right')}
    </nav>
  )
}
