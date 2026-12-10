import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ExtendedKindsToggle } from '../components/ExtendedKindsToggle'
import { Inline } from '../components/Inline'
import { DOMAINS, GROUPS, groupsOf } from '../content/blueprint'
import { ITEMS } from '../content/bank'
import { useLocalize } from '../i18n/content'
import { type Item, itemSummary } from '../content/schema'
import { MASTERY_LEVELS, type Mastery, masteryOf } from '../progress/readiness'
import { type Progress, recordAnswer, useProgress } from '../progress/store'
import { freshResponse } from '../quiz/answer'
import { grade, isAnswered } from '../quiz/grade'
import { useLang, useT } from '../i18n/lang'
import { ItemView, KIND_KEYS, KIND_LABELS } from '../quiz/ItemView'
import { practicePool } from '../quiz/pools'
import { ShortcutHint } from '../quiz/ShortcutHint'
import { useShortcuts } from '../quiz/shortcuts'
import { useCatalog } from '../i18n/catalog'

export default function QuestionsPage() {
  const { itemId } = useParams()
  const lang = useLang()
  // Keying on the id resets the answer state when moving to another item.
  // Keyed on the language too: a response holds option text, so a language switch starts the item afresh.
  return itemId ? <ItemDetail key={`${itemId}|${lang}`} itemId={itemId} /> : <ItemIndex />
}

/** Items matching the topic (`?objective=` or `?domain=`) and kind (`?kind=`) filters, in bank order. */
function topicPool(params: URLSearchParams, progress: Progress): Item[] {
  const groupId = params.get('objective')
  const domainId = params.get('domain')
  const kind = params.get('kind')
  return practicePool(ITEMS, progress.extendedInPractice).filter(
    (i) => (groupId ? i.groupId === groupId : domainId ? i.groupId.startsWith(`${domainId}.`) : true) && (!kind || i.kind === kind),
  )
}

function filtered(params: URLSearchParams, progress: Progress): Item[] {
  const mastery = params.get('mastery')
  const pool = topicPool(params, progress)
  return mastery ? pool.filter((i) => masteryOf(progress.items[i.id]) === mastery) : pool
}

function MasteryBadge({ mastery }: { mastery: Mastery }) {
  const t = useT()
  const level = MASTERY_LEVELS.find((l) => l.id === mastery)!
  return <span className={`shrink-0 rounded border px-1.5 py-0.5 text-xs ${level.tone}`}>{t(`check.mastery.${level.id}`)}</span>
}

function ItemIndex() {
  const t = useT()
  const cat = useCatalog()
  const loc = useLocalize('questions')
  const progress = useProgress()
  const [params, setParams] = useSearchParams()
  const pool = topicPool(params, progress)
  const shown = filtered(params, progress)
  const mastery = params.get('mastery')
  const topic = params.get('objective') ? `objective=${params.get('objective')}` : params.get('domain') ? `domain=${params.get('domain')}` : ''
  const all = practicePool(ITEMS, progress.extendedInPractice)
  const kinds = (Object.keys(KIND_LABELS) as Item['kind'][]).filter((k) => all.some((i) => i.kind === k))

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function setTopic(value: string) {
    const next = new URLSearchParams(params)
    next.delete('objective')
    next.delete('domain')
    if (value) {
      const [key, id] = value.split('=') as [string, string]
      next.set(key, id)
    }
    setParams(next, { replace: true })
  }

  const search = params.toString()
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('check.questions.title')}</h1>
      <p className="text-slate-600">{t('check.questions.intro')}</p>

      <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap gap-4">
          <label className="flex min-w-0 max-w-full flex-wrap items-center gap-2 text-sm">
            {t('check.questions.topic')}
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full min-w-0 rounded border border-slate-300 bg-white px-2 py-1 sm:w-auto sm:max-w-md">
              <option value="">{t('check.questions.allTopics', { count: all.length })}</option>
              {DOMAINS.map((d) => (
                <optgroup key={d.id} label={t('check.questions.domainGroup', { id: d.id, title: cat.domain(d).title })}>
                  <option value={`domain=${d.id}`}>{t('check.questions.allOfDomain', { id: d.id })}</option>
                  {groupsOf(d.id).map((g) => (
                    <option key={g.id} value={`objective=${g.id}`}>
                      {g.id} {cat.group(g).title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="flex flex-wrap items-center gap-2 text-sm">
            {t('check.questions.format')}
            <select
              value={params.get('kind') ?? ''}
              onChange={(e) => update('kind', e.target.value || null)}
              className="rounded border border-slate-300 bg-white px-2 py-1"
            >
              <option value="">{t('check.questions.allFormats')}</option>
              {kinds.map((k) => (
                <option key={k} value={k}>
                  {t(KIND_KEYS[k])}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ExtendedKindsToggle part="practice" />
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('check.questions.masteryFilter')}>
          {MASTERY_LEVELS.map((level) => {
            const count = pool.filter((i) => masteryOf(progress.items[i.id]) === level.id).length
            const active = mastery === level.id
            return (
              <button
                key={level.id}
                type="button"
                aria-pressed={active}
                onClick={() => update('mastery', active ? null : level.id)}
                className={`rounded border px-2 py-1 text-sm ${level.tone} ${active ? 'ring-2 ring-brand' : ''}`}
              >
                {t('check.questions.level', { label: t(`check.mastery.${level.id}`), count })}
              </button>
            )
          })}
        </div>
      </div>

      {shown.length === 0 && <p className="text-slate-500">{t('check.questions.none')}</p>}
      {GROUPS.map((g) => {
        const items = shown.filter((i) => i.groupId === g.id)
        if (items.length === 0) return null
        return (
          <section key={g.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">
              {g.id} {cat.group(g).title}
            </h2>
            <ul className="mt-2 divide-y divide-slate-100">
              {items.map((i) => (
                <li key={i.id}>
                  <Link to={`/questions/${i.id}${search ? `?${search}` : ''}`} className="flex items-start justify-between gap-3 py-2 text-sm hover:text-brand-dark">
                    <span className="line-clamp-2">
                      <span className="text-slate-500">{t(KIND_KEYS[i.kind])} · </span>
                      <span lang={loc.translated(i) ? undefined : 'en'}>
                        <Inline text={itemSummary(loc(i))} />
                      </span>
                    </span>
                    <MasteryBadge mastery={masteryOf(progress.items[i.id])} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function ItemDetail({ itemId }: { itemId: string }) {
  const t = useT()
  const progress = useProgress()
  const [params] = useSearchParams()
  const loc = useLocalize('questions')
  const base = ITEMS.find((i) => i.id === itemId)
  const item = base && loc(base)
  const [response, setResponse] = useState(() => (item ? freshResponse(item) : null))
  const [revealed, setRevealed] = useState(false)
  const navigate = useNavigate()
  const search = params.toString() ? `?${params}` : ''

  // Prev/next walk the filtered list. Answering can move this item out of a
  // mastery filter, so it stays in the list for navigation.
  const list = filtered(params, progress)
  const nav = item && !list.some((i) => i.id === item.id) ? ITEMS.filter((i) => i.id === item.id || list.includes(i)) : list
  const index = item ? nav.findIndex((i) => i.id === item.id) : -1
  const prev = index > 0 ? nav[index - 1] : undefined
  const next = index >= 0 ? nav[index + 1] : undefined

  // Declared before the early return below, so the handlers guard against a missing item.
  useShortcuts({
    Enter: () => {
      if (item && response && !revealed && isAnswered(item, response)) check()
    },
    ArrowLeft: () => prev && navigate(`/questions/${prev.id}${search}`),
    ArrowRight: () => next && navigate(`/questions/${next.id}${search}`),
  })

  if (!item || !response) {
    return (
      <p>
        {t('check.questions.notFound')}{' '}
        <Link to="/questions" className="underline">
          {t('check.questions.backToBank')}
        </Link>
      </p>
    )
  }

  function check() {
    recordAnswer(item!.id, grade(item!, response!))
    setRevealed(true)
  }

  const correct = revealed && grade(item, response)
  return (
    <div className="space-y-6">
      <h1 className="sr-only">{t('check.questions.itemTitle', { id: item.id })}</h1>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-slate-600">
        <Link to={`/questions${search}`} className="hover:underline">
          {t('check.questions.bankLink')}
        </Link>
        <span className="flex items-center gap-2">
          {t('check.questions.position', { n: index + 1, total: nav.length })}<MasteryBadge mastery={masteryOf(progress.items[item.id])} />
        </span>
      </div>
      <ItemView item={item} response={response} onChange={setResponse} revealed={revealed} keyboard />
      {revealed && (
        <p role="status" className={`text-lg font-semibold ${correct ? 'text-green-600' : 'text-red-600'}`}>
          {correct ? t('check.questions.correct') : t('check.questions.wrong')}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3 text-sm">
          {prev && (
            <Link to={`/questions/${prev.id}${search}`} className="rounded border px-3 py-2">
              {t('check.questions.previous')}
            </Link>
          )}
          {next && (
            <Link to={`/questions/${next.id}${search}`} className="rounded border px-3 py-2">
              {t('check.questions.next')}
            </Link>
          )}
        </div>
        {!revealed && (
          <button onClick={check} disabled={!isAnswered(item, response)} className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-40">
            {t('check.questions.checkAnswer')}
          </button>
        )}
      </div>
      <ShortcutHint items={[['1–6', t('check.questions.keySelect')], ['Enter', t('check.questions.keyCheck')], ['← →', t('check.questions.keyMove')]]} />
    </div>
  )
}
