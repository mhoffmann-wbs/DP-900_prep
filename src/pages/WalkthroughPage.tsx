import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { EnglishOnly } from '../components/EnglishOnly'
import { WALKTHROUGHS, type Walkthrough, walkthroughIn } from '../content/walkthroughs'
import { lessonComponents } from '../lessons/components'
import { useLang, useT } from '../i18n/lang'
import { resetWalkthrough, setWalkthroughStep, useProgress } from '../progress/store'

export default function WalkthroughPage() {
  const { walkthroughId } = useParams()
  const t = useT()
  const lang = useLang()
  if (!walkthroughId) return <WalkthroughList />
  const found = walkthroughIn(lang, walkthroughId)
  if (!found) return <h1 className="text-2xl font-semibold">{t('learn.walk.notFound', { id: walkthroughId })}</h1>
  return <WalkthroughView key={`${walkthroughId}|${lang}`} walkthrough={found.walkthrough} englishOnly={!found.translated} />
}

function Optional() {
  const t = useT()
  return (
    <p className="rounded-lg border-l-4 border-accent bg-white p-4 text-sm">
      <strong>{t('learn.walk.optionalLabel')}</strong> {t('learn.walk.optionalText')}
    </p>
  )
}

function WalkthroughList() {
  const { walkthroughs } = useProgress()
  const t = useT()
  const lang = useLang()
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('learn.walk.title')}</h1>
      <p className="text-slate-600">
        {t('learn.walk.intro')}
      </p>
      <Optional />
      <ul className="grid gap-4 sm:grid-cols-2">
        {WALKTHROUGHS.map(({ meta: base }) => {
          const { walkthrough, translated } = walkthroughIn(lang, base.id)!
          const meta = walkthrough.meta
          const done = walkthroughs[meta.id]?.length ?? 0
          return (
            <li key={meta.id} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t('learn.walk.cardMeta', { groups: meta.groups.join(', '), minutes: meta.minutes })}
              </p>
              <h2 className="mt-1 font-semibold">
                <Link to={`/explore/walkthroughs/${meta.id}`} className="text-brand-dark underline-offset-2 hover:underline">
                  {meta.title}
                </Link>
                {!translated && <EnglishOnly />}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{meta.summary}</p>
              <p className="mt-2 text-sm">
                <strong>{t('learn.walk.needs')}</strong> {meta.needs}
              </p>
              <p className="mt-1 text-sm">
                <strong>{t('learn.walk.cost')}</strong> {meta.cost}
              </p>
              {done > 0 && (
                <p translate="no" className="mt-1 text-sm text-slate-500">
                  {t('learn.walk.stepsDone', { done, total: meta.steps.length })}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function WalkthroughView({ walkthrough: { meta, Content }, englishOnly }: { walkthrough: Walkthrough; englishOnly: boolean }) {
  const t = useT()
  const ticked = useProgress().walkthroughs[meta.id] ?? []
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <article className="space-y-6">
      <Link to="/explore/walkthroughs" className="text-sm text-slate-600 hover:underline print:hidden">
        {t('learn.walk.back')}
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{meta.title}</h1>
        <p className="text-lg text-slate-700">{meta.summary}</p>
        <p className="text-sm text-slate-500">
          {t('learn.walk.checked', { minutes: meta.minutes, date: meta.updated })}
          {englishOnly && <EnglishOnly />}
        </p>
      </header>
      <Optional />
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{t('learn.walk.youNeed')}</h2>
          <p className="mt-1 text-sm">{meta.needs}</p>
          <h2 className="mt-3 font-semibold">{t('learn.walk.estimatedCost')}</h2>
          <p className="mt-1 text-sm">{meta.cost}</p>
          <h2 className="mt-3 font-semibold">{t('learn.walk.stayCheap')}</h2>
          <p className="mt-1 text-sm">{meta.stayCheap}</p>
        </div>
        <fieldset className="rounded-lg border border-slate-200 bg-white p-4">
          <legend className="px-1 font-semibold">
            {t('learn.walk.checklist')}{' '}
            <span translate="no">{t('learn.walk.checklistCount', { done: ticked.length, total: meta.steps.length })}</span>
          </legend>
          <ol className="space-y-1 text-sm">
            {meta.steps.map((step, i) => (
              <li key={step}>
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={ticked.includes(i)}
                    onChange={(e) => setWalkthroughStep(meta.id, i, e.target.checked)}
                    className="mt-1"
                  />
                  <span className={ticked.includes(i) ? 'text-slate-500 line-through' : ''}>
                    {i + 1}. {step}
                  </span>
                </label>
              </li>
            ))}
          </ol>
          {ticked.length > 0 && (
            <button type="button" translate="no" onClick={() => resetWalkthrough(meta.id)} className="mt-3 rounded border px-3 py-1 text-sm print:hidden">
              {t('learn.walk.clear')}
            </button>
          )}
        </fieldset>
      </section>
      <div className="prose max-w-none prose-a:text-brand-dark prose-code:before:content-none prose-code:after:content-none" lang={englishOnly ? 'en' : undefined}>
        <Content components={lessonComponents} />
      </div>
      <footer className="space-y-3 border-t border-slate-200 pt-4 text-sm">
        <div>
          <h2 className="font-semibold">{t('learn.walk.sources')}</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {meta.links.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer" className="text-brand-dark underline">
                  {link.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">{t('learn.walk.lessons')}</h2>
          <ul className="mt-1 flex flex-wrap gap-2">
            {meta.groups.map((id) => (
              <li key={id}>
                <Link to={`/learn/${id}`} className="rounded border px-3 py-1">
                  {t('learn.walk.lesson', { id })}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </article>
  )
}
