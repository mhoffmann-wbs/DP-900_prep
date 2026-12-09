import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { EnglishOnly } from '../components/EnglishOnly'
import { type Guide, guideIn } from '../content/guides'
import { useLang, useT } from '../i18n/lang'
import { lessonComponents } from '../lessons/components'

export default function GuidePage() {
  const { slug } = useParams()
  const t = useT()
  const lang = useLang()
  const found = slug ? guideIn(lang, slug) : undefined
  if (!found) {
    return (
      <p>
        {t('learn.guide.notFound')}{' '}
        <Link to="/" className="underline">
          {t('learn.guide.backHome')}
        </Link>
      </p>
    )
  }
  return <GuideView key={`${slug}|${lang}`} guide={found.guide} englishOnly={!found.translated} />
}

function GuideView({ guide: { meta, Content }, englishOnly }: { guide: Guide; englishOnly: boolean }) {
  const t = useT()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <article className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{meta.title}</h1>
        <p className="text-slate-600">{meta.summary}</p>
        <p className="flex items-center gap-3 text-sm text-slate-500">
          {t('learn.guide.checked', { date: meta.updated })}
          {englishOnly && <EnglishOnly />}
          <button type="button" onClick={() => window.print()} className="rounded border px-3 py-1 print:hidden">
            {t('learn.guide.print')}
          </button>
        </p>
      </header>
      <div className="prose max-w-none prose-a:text-brand-dark prose-code:before:content-none prose-code:after:content-none" lang={englishOnly ? 'en' : undefined}>
        <Content components={lessonComponents} />
      </div>
      <section className="rounded-lg border border-slate-200 bg-white p-4 break-inside-avoid">
        <h2 className="font-semibold">{t('learn.guide.sources')}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {meta.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className="text-brand-dark underline">
                {link.title}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
