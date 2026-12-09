import { type ReactNode, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { interpolate, useT } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'
import { ExtendedKindsToggle } from '../components/ExtendedKindsToggle'
import { DOMAINS, DOMAIN_BY_ID, MOCK, GROUPS, groupsOf } from '../content/blueprint'
import { ITEMS } from '../content/bank'
import { useLocalize } from '../i18n/content'
import type { Item } from '../content/schema'
import { weakAreaItems } from '../progress/readiness'
import { getProgress, recordAnswer, useProgress } from '../progress/store'
import { freshResponse } from '../quiz/answer'
import { type Response, grade, isAnswered, scoreParts, sumPoints } from '../quiz/grade'
import { ItemView } from '../quiz/ItemView'
import { practicePool, groupWeights } from '../quiz/pools'
import { shuffle } from '../quiz/random'
import { buildFocusSet, buildMixedSet, orderLeastMastered } from '../quiz/sampler'
import { ScoreTable } from '../quiz/ScoreTable'
import { SessionReview } from '../quiz/SessionReview'
import { ShortcutHint } from '../quiz/ShortcutHint'
import { useShortcuts } from '../quiz/shortcuts'
import { useCatalog } from '../i18n/catalog'

/** Sizes offered for a mixed set; the last one matches the real exam length. */
const MIX_SIZES = [10, 25, MOCK.items]

const MODES: { focus: boolean; label: UiKey; hint: UiKey }[] = [
  { focus: false, label: 'quiz.practice.modeAny', hint: 'quiz.practice.modeAnyHint' },
  { focus: true, label: 'quiz.practice.modeLeast', hint: 'quiz.practice.modeLeastHint' },
]

export default function PracticePage() {
  const t = useT()
  const cat = useCatalog()
  const [params] = useSearchParams()
  const groupId = params.get('objective')
  const domainId = params.get('domain')
  const mix = Number(params.get('mix'))
  const focus = params.get('focus') === '1'
  // Progress is read once per selection (sessions keep their first order), so
  // answering during a session doesn't reshuffle it.
  const progress = getProgress()
  const pool = practicePool(ITEMS, progress.extendedInPractice)
  const weights = groupWeights()
  const streakOf = (id: string) => progress.items[id]?.streak ?? 0
  const suffix = focus ? t('quiz.practice.leastSuffix') : ''
  // Bumping the round re-samples the same kind of set and remounts the session.
  const [round, setRound] = useState(0)
  const again = () => setRound((r) => r + 1)

  if (params.get('weak')) {
    const items = shuffle(weakAreaItems(GROUPS, pool, progress, weights))
    return <PracticeSession key={`weak|${round}`} items={items} label={t('quiz.practice.weak')} onAgain={again} />
  }
  if (mix > 0) {
    const items = focus ? buildFocusSet(pool, weights, mix, streakOf) : buildMixedSet(pool, weights, mix)
    return <PracticeSession key={`mix|${mix}|${focus}|${round}`} items={items} label={`${t('quiz.practice.mixed')}${suffix}`} onAgain={again} />
  }
  if (!groupId && !domainId) return <PracticePicker />

  const items = pool.filter((i) => (groupId ? i.groupId === groupId : i.groupId.startsWith(`${domainId}.`)))
  const label = groupId
    ? t('quiz.practice.objectiveLabel', { id: groupId, title: cat.title(groupId) ?? '' })
    : t('quiz.practice.domainLabel', { id: domainId!, title: DOMAIN_BY_ID.get(domainId!)?.title ?? '' })
  // Keying on the selection resets the session when the learner picks something else.
  return (
    <PracticeSession
      key={`${groupId}|${domainId}|${focus}|${round}`}
      items={focus ? orderLeastMastered(items, streakOf) : shuffle(items)}
      label={`${label}${suffix}`}
      onAgain={again}
    />
  )
}

function PracticePicker() {
  const t = useT()
  const cat = useCatalog()
  const progress = useProgress()
  const pool = practicePool(ITEMS, progress.extendedInPractice)
  const [focus, setFocus] = useState(false)
  const count = (prefix: string) => pool.filter((i) => `${i.groupId}.`.startsWith(`${prefix}.`)).length
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('quiz.practice.title')}</h1>
      <p className="text-slate-600">
        {interpolate(t('quiz.practice.intro'), {
          link: (
            <Link to="/questions" className="text-brand-dark underline">
              {t('quiz.practice.bankLink')}
            </Link>
          ),
        })}
      </p>
      <div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('quiz.practice.selection')}>
          {MODES.map((mode) => (
            <button
              key={mode.focus ? 'least' : 'any'}
              type="button"
              aria-pressed={focus === mode.focus}
              onClick={() => setFocus(mode.focus)}
              className={`rounded px-3 py-1 text-sm ${focus === mode.focus ? 'bg-brand text-chalk' : 'border border-slate-300 text-slate-700'}`}
            >
              {t(mode.label)}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">{t(MODES.find((m) => m.focus === focus)!.hint)}</p>
      </div>
      <ExtendedKindsToggle part="practice" />
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">{t('quiz.practice.mixed')}</h2>
        <p className="mt-1 text-sm text-slate-600">
          {t('quiz.practice.mixedIntro')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MIX_SIZES.map((n) => (
            <Link key={n} to={withMode(`?mix=${n}`, focus)} className="rounded border border-brand px-3 py-1 text-sm text-brand-dark hover:bg-brand/10">
              {t('quiz.practice.nQuestions', { n })}
            </Link>
          ))}
        </div>
      </section>
      {DOMAINS.map((d) => (
        <section key={d.id} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">
            <PracticeLink to={withMode(`?domain=${d.id}`, focus)} count={count(d.id)}>
              {t('quiz.practice.domainHeading', { id: d.id, title: cat.domain(d).title })}
            </PracticeLink>
          </h2>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {groupsOf(d.id).map((g) => (
              <li key={g.id} className="text-sm">
                <PracticeLink to={withMode(`?objective=${g.id}`, focus)} count={count(g.id)}>
                  {g.id} {cat.group(g).title}
                </PracticeLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function withMode(search: string, focus: boolean) {
  return focus ? `${search}&focus=1` : search
}

function PracticeLink({ to, count, children }: { to: string; count: number; children: ReactNode }) {
  const t = useT()
  if (count === 0) {
    return (
      <span className="text-slate-500">
        {children} <span className="text-xs">{t('quiz.practice.noQuestionsYet')}</span>
      </span>
    )
  }
  return (
    <Link to={to} className="text-brand-dark underline-offset-2 hover:underline">
      {children} <span className="text-xs text-slate-500">({count})</span>
    </Link>
  )
}

/** Runs `items` in the order given; callers decide how they are sampled and ordered. */
function PracticeSession({ items: initial, label, onAgain }: { items: Item[]; label: string; onAgain: () => void }) {
  const t = useT()
  const cat = useCatalog()
  // The session keeps the language it started in: responses hold option text, so they must be graded on the item shown.
  const loc = useLocalize('questions')
  const [items] = useState(() => initial.map((i) => loc(i)))
  const [index, setIndex] = useState(0)
  const [response, setResponse] = useState<Response | null>(() => (initial[0] ? freshResponse(initial[0]) : null))
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState<Record<string, Response>>({})
  const item = items[index]

  // Enter checks the answer, then moves on. Declared before the early returns below.
  useShortcuts({
    Enter: () => {
      if (!item || !response) return
      if (revealed) next()
      else if (isAnswered(item, response)) check()
    },
  })

  if (items.length === 0) {
    return (
      <p>
        {t('quiz.practice.empty')}{' '}
        <Link to="/practice" className="underline">
          {t('quiz.practice.back')}
        </Link>
      </p>
    )
  }

  const answered = items.filter((i) => i.id in answers)
  const right = answered.filter((i) => grade(i, answers[i.id]!)).length
  const pointsOf = (xs: readonly Item[]) => sumPoints(xs.flatMap((i) => scoreParts(i, answers[i.id]!)))

  if (!item || !response) {
    const groupIds = [...new Set(answered.map((i) => i.groupId))].sort()
    const rows = groupIds.map((id) => {
      return { id, label: cat.title(id)!, ...pointsOf(answered.filter((i) => i.groupId === id)) }
    })
    const points = pointsOf(answered)
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t('quiz.practice.complete', { label })}</h1>
        <p>
          {t('quiz.practice.summary', { right, answered: answered.length, earned: points.earned, possible: points.possible })}
        </p>
        {/* A single-objective session would just repeat the total. */}
        {rows.length > 1 && <ScoreTable rows={rows} heading={t('quiz.practice.objectiveCol')} />}
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={onAgain} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            {t('quiz.practice.again')}
          </button>
          <Link to="/practice" className="underline">
            {t('quiz.practice.back')}
          </Link>
        </div>
        <SessionReview items={items} answers={answers} />
      </div>
    )
  }

  function check() {
    recordAnswer(item!.id, grade(item!, response!))
    setAnswers((a) => ({ ...a, [item!.id]: response! }))
    setRevealed(true)
  }

  function next() {
    const following = items[index + 1]
    setIndex((i) => i + 1)
    setResponse(following ? freshResponse(following) : null)
    setRevealed(false)
  }

  const correct = revealed && grade(item, response)
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-slate-600">
        <h1 className="font-semibold text-slate-800">{label}</h1>
        <span>
          {t('quiz.practice.progress', { n: index + 1, total: items.length })}
          {t('quiz.practice.correctCount', { right, answered: answered.length })}
        </span>
      </div>
      <ItemView key={item.id} item={item} response={response} onChange={setResponse} revealed={revealed} keyboard />
      {revealed && (
        <p role="status" className={`text-lg font-semibold ${correct ? 'text-green-600' : 'text-red-600'}`}>
          {correct ? t('quiz.correct') : t('quiz.notQuite')}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <ShortcutHint items={[['1–6', t('quiz.shortcut.select')], ['Enter', revealed ? t('quiz.shortcut.next') : t('quiz.shortcut.check')]]} />
        {revealed ? (
          <button onClick={next} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            {index + 1 === items.length ? t('quiz.practice.finish') : t('quiz.practice.next')}
          </button>
        ) : (
          <button
            onClick={check}
            disabled={!isAnswered(item, response)}
            className="rounded bg-brand px-4 py-2 font-medium text-chalk disabled:opacity-40"
          >
            {t('quiz.practice.check')}
          </button>
        )}
      </div>
    </div>
  )
}
