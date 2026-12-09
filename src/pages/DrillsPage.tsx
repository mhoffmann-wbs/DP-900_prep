import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { DRILL_DECKS, DRILL_DECK_BY_ID, cardIds } from '../content/drills'
import type { DrillDeck } from '../content/schema'
import { SERVICE_BY_ID } from '../content/services'
import { type DrillQuestion, ROUND_SIZE, buildRound } from '../drills/round'
import { EnglishOnly } from '../components/EnglishOnly'
import { useLocalize } from '../i18n/content'
import { interpolate, useLang, useT } from '../i18n/lang'
import { getProgress, recordDrillRound, useProgress } from '../progress/store'
import { ShortcutHint } from '../quiz/ShortcutHint'
import { useShortcuts } from '../quiz/shortcuts'
import { type Catalog, useCatalog } from '../i18n/catalog'

export default function DrillsPage() {
  const t = useT()
  const { deckId } = useParams()
  const [params] = useSearchParams()
  const lang = useLang()
  const loc = useLocalize('drills')
  const base = deckId ? DRILL_DECK_BY_ID.get(deckId) : undefined
  const deck = base && loc(base)
  // Bumping the round re-samples the deck and remounts the runner.
  const [round, setRound] = useState(0)
  if (!deckId) return <DeckList />
  if (!deck) return <h1 className="text-2xl font-semibold">{t('cards.drills.noDrill', { id: deckId })}</h1>
  const misses = params.get('misses') === '1'
  return <DrillRunner key={`${deck.id}|${misses}|${round}|${lang}`} deck={deck} misses={misses} onAgain={() => setRound((r) => r + 1)} />
}

function missesOf(deck: DrillDeck, missed: readonly string[]): string[] {
  const ids = new Set(cardIds(deck))
  return missed.filter((id) => ids.has(id))
}

function DeckList() {
  const t = useT()
  const progress = useProgress()
  const loc = useLocalize('drills')
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{t('cards.drills.title')}</h1>
      <p className="text-slate-600">
        {interpolate(t('cards.drills.intro', { size: ROUND_SIZE }), {
          which: <strong>{t('cards.drills.whichBold')}</strong>,
          sorters: <strong>{t('cards.drills.sortersBold')}</strong>,
        })}
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {DRILL_DECKS.map((base) => {
          const deck = loc(base)
          const stat = progress.drills[deck.id]
          const misses = missesOf(deck, progress.drillMisses).length
          const size = cardIds(deck).length
          return (
            <li key={deck.id} className="flex flex-col rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                {t('cards.drills.meta', { kind: deck.kind === 'which' ? t('cards.drills.whichBold') : t('cards.drills.sorter'), size, groups: deck.groups.join(', ') })}
                {!loc.translated(deck) && <EnglishOnly />}
              </p>
              <h2 className="mt-1 font-semibold">{deck.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-600">{deck.description}</p>
              <p className="mt-2 text-xs text-slate-500">
                {stat
                  ? t(stat.rounds === 1 ? 'cards.drills.stat.one' : 'cards.drills.stat.other', { best: stat.best, streak: stat.bestStreak, rounds: stat.rounds })
                  : t('cards.drills.notPlayed')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/explore/drills/${deck.id}`} className="rounded bg-brand px-3 py-1 text-sm font-medium text-chalk">
                  {t('cards.drills.play')}<span className="sr-only">: {deck.title}</span>
                </Link>
                {misses > 0 && (
                  <Link to={`/explore/drills/${deck.id}?misses=1`} className="rounded border border-brand px-3 py-1 text-sm text-brand-dark">
                    {t('cards.drills.replay', { count: misses })}<span className="sr-only">: {deck.title}</span>
                  </Link>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function useElapsed(running: boolean) {
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [running])
  return now - start
}

const clock = (ms: number) => {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** A catalog service in the learner's language. */
function serviceOf(id: string, cat: Catalog) {
  const service = SERVICE_BY_ID.get(id)
  return service && cat.service(service)
}

function choiceLabel(deck: DrillDeck, id: string, cat: Catalog): string {
  return deck.kind === 'which' ? (serviceOf(id, cat)?.name ?? id) : (deck.buckets.find((b) => b.id === id)?.label ?? id)
}

function DrillRunner({ deck, misses, onAgain }: { deck: DrillDeck; misses: boolean; onAgain: () => void }) {
  const t = useT()
  const cat = useCatalog()
  const [questions] = useState<DrillQuestion[]>(() =>
    buildRound(deck, misses ? { only: new Set(missesOf(deck, getProgress().drillMisses)) } : {}),
  )
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const elapsed = useElapsed(!done)
  const q = questions[index]
  const picked = picks[index]

  useShortcuts(
    {
      ...Object.fromEntries((q?.choices ?? []).map((id, i) => [String(i + 1), () => picked === undefined && pick(id)])),
      Enter: () => picked !== undefined && next(),
    },
    !done,
  )

  if (questions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{deck.title}</h1>
        <p>
          {t('cards.drills.noMisses')}{' '}
          <Link to="/explore/drills" className="underline">
            {t('cards.drills.back')}
          </Link>
        </p>
      </div>
    )
  }

  function pick(id: string) {
    setPicks((p) => [...p, id])
  }

  function next() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1)
      return
    }
    const right = questions.filter((x, i) => picks[i] === x.answer)
    let streak = 0
    let run = 0
    questions.forEach((x, i) => {
      run = picks[i] === x.answer ? run + 1 : 0
      streak = Math.max(streak, run)
    })
    recordDrillRound(deck.id, {
      correct: right.length,
      total: questions.length,
      streak,
      hit: right.map((x) => x.id),
      missed: questions.filter((x, i) => picks[i] !== x.answer).map((x) => x.id),
    })
    setDone(true)
  }

  const correctSoFar = questions.filter((x, i) => picks[i] === x.answer).length

  if (done) {
    const missed = questions.filter((x, i) => picks[i] !== x.answer)
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{t('cards.drills.complete', { title: deck.title })}</h1>
        <p>
          {t('cards.drills.result', { correct: correctSoFar, total: questions.length, time: clock(elapsed) })}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={onAgain} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            {misses ? t('cards.drills.replayAgain') : t('cards.drills.another')}
          </button>
          <Link to="/explore/drills" className="underline">
            {t('cards.drills.back')}
          </Link>
        </div>
        {missed.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('cards.drills.missedCards')}</h2>
            {missed.map((x) => (
              <div key={x.id} className="rounded border border-slate-200 bg-white p-3 text-sm">
                <p>{x.prompt}</p>
                <p className="mt-1">
                  <span className="text-red-600">{t('cards.drills.youPicked', { name: choiceLabel(deck, picks[questions.indexOf(x)]!, cat) })}</span> ·{' '}
                  <span className="text-green-700">{t('cards.drills.answerIs', { name: choiceLabel(deck, x.answer, cat) })}</span>
                </p>
              </div>
            ))}
          </section>
        )}
      </div>
    )
  }

  const revealed = picked !== undefined
  const right = picked === q!.answer
  return (
    <div className="space-y-6">
      <h1 className="sr-only">{deck.title}</h1>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-slate-600">
        <span>
          {deck.title}
          {misses && t('cards.drills.missedSuffix')}
        </span>
        <span>
          {interpolate(t('cards.drills.progress', { pos: index + 1, total: questions.length, correct: correctSoFar, time: '{time}' }), {
            time: <span aria-label={t('cards.drills.timeElapsed')}>{clock(elapsed)}</span>,
          })}
        </span>
      </div>
      <p className="text-lg">{q!.prompt}</p>
      <div className={`grid gap-2 ${deck.kind === 'which' ? 'sm:grid-cols-2' : 'sm:grid-flow-col sm:auto-cols-fr'}`} role="group" aria-label={t('cards.drills.choices')}>
        {q!.choices.map((id, i) => {
          const isAnswer = revealed && id === q!.answer
          const isWrongPick = revealed && id === picked && !right
          return (
            <button
              key={id}
              type="button"
              disabled={revealed}
              onClick={() => pick(id)}
              className={`rounded border px-3 py-2 text-left ${
                isAnswer ? 'border-green-600 bg-green-600/10' : isWrongPick ? 'border-red-600 bg-red-600/10' : 'border-slate-300 bg-white'
              } ${revealed ? '' : 'hover:border-brand'}`}
            >
              <span className="mr-2 font-mono text-xs text-slate-500">{i + 1}</span>
              {choiceLabel(deck, id, cat)}
            </button>
          )
        })}
      </div>
      {revealed && (
        <div className="space-y-2">
          <p role="status" className={`text-lg font-semibold ${right ? 'text-green-600' : 'text-red-600'}`}>
            {right ? t('cards.drills.correct') : t('cards.drills.itsAnswer', { name: choiceLabel(deck, q!.answer, cat) })}
          </p>
          {q!.why && <p className="text-slate-700">{q!.why}</p>}
          {deck.kind === 'which' && (
            <dl className="space-y-1 text-sm">
              {[...new Set([q!.answer, picked])].map((id) => (
                <div key={id}>
                  <dt className="inline font-medium">{choiceLabel(deck, id, cat)}: </dt>
                  <dd className="inline text-slate-600">{serviceOf(id, cat)?.oneLiner}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <ShortcutHint items={[[`1–${q!.choices.length}`, t('cards.key.pick')], [t('cards.key.enter'), t('cards.key.next')]]} />
        {revealed && (
          <button onClick={next} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            {index + 1 === questions.length ? t('cards.drills.finish') : t('cards.drills.nextCard')}
          </button>
        )}
      </div>
    </div>
  )
}
