import { Suspense } from 'react'
import { Link, useParams } from 'react-router'
import { EnglishOnly } from '../components/EnglishOnly'
import { useLocalize } from '../i18n/content'
import { useLang, useT } from '../i18n/lang'
import { GROUP_BY_ID } from '../content/blueprint'
import { SIMS, SIM_BY_ID, simGroups } from '../content/sims'
import type { Sim } from '../content/schema'
import { SIM_REGISTRY } from '../sims/registry'
import { TryItems } from '../sims/TryItems'
import { localUrl, useCatalog } from '../i18n/catalog'

export default function SimPage() {
  const t = useT()
  const { simId } = useParams()
  const lang = useLang()
  const loc = useLocalize('sims')
  if (!simId) return <SimList />
  const base = SIM_BY_ID.get(simId)
  const sim = base && loc(base)
  if (!sim || !SIM_REGISTRY.has(simId)) return <h1 className="text-2xl font-semibold">{t('sql.sims.notFound', { id: simId })}</h1>
  // Keying on the id resets every slider when moving to another simulator.
  return <SimView key={`${sim.id}|${lang}`} sim={sim} />
}

function SimList() {
  const t = useT()
  const loc = useLocalize('sims')
  const sims = SIMS.filter((s) => SIM_REGISTRY.has(s.id)).map((s) => loc(s))
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('sql.sims.title')}</h1>
      <p className="text-slate-600">
        {t('sql.sims.intro')}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {sims.map((s) => (
          <li key={s.id} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">{t('sql.sims.objectives', { ids: simGroups(s).join(', ') })}</p>
            <h2 className="mt-1 font-semibold">
              <Link to={`/explore/sims/${s.id}`} className="text-brand-dark underline-offset-2 hover:underline">
                {s.title}
              </Link>
              {!loc.translated(s) && <EnglishOnly />}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{s.description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SimView({ sim }: { sim: Sim }) {
  const t = useT()
  const lang = useLang()
  const cat = useCatalog()
  const entry = SIM_REGISTRY.get(sim.id)!
  const params = entry.params.safeParse(sim.params)
  const Component = entry.Component
  return (
    <article className="space-y-6">
      <Link to="/explore/sims" className="text-sm text-slate-600 hover:underline">
        ← {t('sql.sims.title')}
      </Link>
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{sim.title}</h1>
        <p className="text-lg text-slate-700">{sim.intro}</p>
      </header>

      {params.success ? (
        <Suspense fallback={<p className="text-slate-500">{t('sql.sims.loading')}</p>}>
          <Component params={params.data as never} />
        </Suspense>
      ) : (
        <p className="text-red-600">{t('sql.sims.invalid', { message: params.error.message })}</p>
      )}

      <section className="rounded-lg border border-brand/40 bg-brand/5 p-4">
        <h2 className="mb-2 font-semibold">{t('sql.sims.forExam')}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {sim.takeaways.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </section>

      <TryItems itemIds={sim.tryItems} />

      <footer className="space-y-3 border-t border-slate-200 pt-4 text-sm">
        <div>
          <h2 className="font-semibold">{t('sql.sims.bullets')}</h2>
          <ul className="mt-1 space-y-1">
            {sim.objectives.map((id) => (
              <li key={id}>
                <span className="font-mono text-slate-500">{id}</span> {cat.title(id)}
              </li>
            ))}
          </ul>
        </div>
        {sim.links && (
          <div>
            <h2 className="font-semibold">{t('sql.sims.sources')}</h2>
            <ul className="mt-1 list-disc pl-5">
              {sim.links.map((l) => (
                <li key={l.url}>
                  <a href={localUrl(lang, l.url)} target="_blank" rel="noreferrer" className="text-brand-dark underline">
                    {l.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="flex flex-wrap gap-2">
          {simGroups(sim).map((g) => (
            <Link key={g} to={`/learn/${g}`} className="rounded border px-3 py-1">
              {t('sql.sims.lesson', { id: g, title: GROUP_BY_ID.get(g)?.title ?? '' })}
            </Link>
          ))}
        </p>
      </footer>
    </article>
  )
}
