import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ExtendedKindsToggle } from '../components/ExtendedKindsToggle'
import { EXAM_FORMAT, MOCK } from '../content/blueprint'
import { ITEMS } from '../content/bank'
import { translatedOnly, useLocalize } from '../i18n/content'
import { type Item, scoredCount } from '../content/schema'
import { getProgress, recordAnswer, recordMockResult, useProgress } from '../progress/store'
import { freshResponse } from '../quiz/answer'
import { type Response, grade, isAnswered, scoreParts } from '../quiz/grade'
import { type Lang, formatNumber, interpolate, useLang, useT } from '../i18n/lang'
import { ItemView } from '../quiz/ItemView'
import { type MockScore, scoreMock } from '../quiz/results'
import { type MockExam, buildMockExam } from '../quiz/sampler'
import { ScoreTable } from '../quiz/ScoreTable'
import { ShortcutHint } from '../quiz/ShortcutHint'
import { useShortcuts } from '../quiz/shortcuts'

type Answers = Record<string, Response>

/** Items the learner has answered before, so a new mock prefers fresh ones. */
const seenItems = () => new Set(Object.entries(getProgress().items).flatMap(([id, s]) => (s.attempts > 0 ? [id] : [])))

/** A German mock draws only from items with a current German version. */
const newExam = (lang: Lang): MockExam => buildMockExam(translatedOnly(lang, 'questions', ITEMS), getProgress().extendedInMock, seenItems())

export default function MockExamPage() {
  const [exam, setExam] = useState<MockExam | null>(null)
  const [result, setResult] = useState<{ score: MockScore; answers: Answers } | null>(null)
  // Keys the runner so a new exam starts with a fresh clock, answers and flags.
  const [attempt, setAttempt] = useState(0)
  // An exam keeps the language it started in, so answers are graded on the items shown.
  const loc = useLocalize('questions')
  const lang = useLang()

  function start() {
    const fresh = newExam(lang)
    setExam({ ...fresh, items: fresh.items.map((i) => loc(i)) })
    setResult(null)
    setAttempt((a) => a + 1)
  }

  if (result && exam) return <MockResults exam={exam} score={result.score} answers={result.answers} onRestart={start} />
  if (exam) {
    return (
      <MockRunner
        key={attempt}
        exam={exam}
        onSubmit={(answers) => {
          const score = scoreMock(exam.items, (item) => scoreParts(item, answers[item.id]!))
          const at = Date.now()
          for (const item of exam.items) recordAnswer(item.id, grade(item, answers[item.id]!), at)
          recordMockResult({
            at,
            extended: exam.extended,
            earned: score.earned,
            possible: score.possible,
            percent: score.percent,
            scaled: score.scaled,
            passed: score.passed,
            domains: score.domains.map(({ id, earned, possible }) => ({ id, earned, possible })),
          })
          setResult({ score, answers })
        }}
      />
    )
  }
  return <MockIntro onStart={start} />
}

function MockIntro({ onStart }: { onStart: () => void }) {
  const t = useT()
  const lang = useLang()
  useProgress() // re-render when the extended-kinds toggle changes
  const preview = newExam(lang)
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-3xl font-bold">{t('check.mock.title')}</h1>
      <p>
        {t('check.mock.intro1', {
          minutes: EXAM_FORMAT.minutes,
          min: EXAM_FORMAT.minItems,
          max: EXAM_FORMAT.maxItems,
          items: MOCK.items,
          scaleMin: formatNumber(lang, EXAM_FORMAT.scaleMin),
          scaleMax: formatNumber(lang, EXAM_FORMAT.scaleMax),
          pass: EXAM_FORMAT.passScore,
        })}
      </p>
      <p>{t('check.mock.intro2')}</p>
      <ExtendedKindsToggle part="mock" />
      <p className="text-sm text-slate-600">
        {interpolate(t('check.mock.practiceHint'), {
          link: (
            <Link to="/practice" className="text-brand-dark underline">
              {t('check.mock.mixedSet')}
            </Link>
          ),
        })}
      </p>
      {preview.shortfall > 0 && (
        <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">
          {interpolate(
            t('check.mock.shortfall', { questions: '{questions}', time: '{time}' }),
            {
              questions: <strong>{preview.questions}</strong>,
              time: <strong>{t('check.mock.minutes', { n: preview.minutes })}</strong>,
            },
          )}
        </p>
      )}
      <button onClick={onStart} disabled={preview.items.length === 0} className="rounded bg-brand px-5 py-2 font-medium text-chalk disabled:opacity-40">
        {t('check.mock.start')}
      </button>
    </div>
  )
}

function MockRunner({ exam, onSubmit }: { exam: MockExam; onSubmit: (answers: Answers) => void }) {
  const t = useT()
  const [deadline] = useState(() => Date.now() + exam.minutes * 60_000)
  const [now, setNow] = useState(() => Date.now())
  const [index, setIndex] = useState(0)
  // Ordering items start scrambled, so every response exists from the start.
  const [answers, setAnswers] = useState<Answers>(() => Object.fromEntries(exam.items.map((i) => [i.id, freshResponse(i)])))
  const [touched, setTouched] = useState<Set<string>>(new Set())
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [reviewing, setReviewing] = useState(false)
  // Once the review screen has been reached, items offer a way straight back to it.
  const [reviewed, setReviewed] = useState(false)

  const submit = useCallback(() => onSubmit(answers), [answers, onSubmit])
  const remaining = Math.max(0, deadline - now)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (remaining === 0) submit()
  }, [remaining, submit])

  const item = exam.items[index]!
  // A build list without distractors starts full, so it counts as answered once the learner has moved a step.
  const answered = (i: Item) => (i.kind === 'order' && !i.distractors?.length ? touched.has(i.id) : isAnswered(i, answers[i.id]!))
  const unanswered = exam.items.filter((i) => !answered(i)).length
  // Screens show items, but the exam counts questions: a case study is several.
  const firstQuestion = exam.items.slice(0, index).reduce((n, i) => n + scoredCount(i), 1)
  const lastQuestion = firstQuestion + scoredCount(item) - 1

  function toggleFlag(id: string) {
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const isLast = index + 1 === exam.items.length
  const openReview = () => {
    setReviewing(true)
    setReviewed(true)
  }
  const goNext = () => (isLast ? openReview() : setIndex((i) => i + 1))
  // M for "mark": F is an answer letter on six-option items.
  useShortcuts(
    {
      Enter: goNext,
      ArrowRight: goNext,
      ArrowLeft: () => setIndex((i) => Math.max(0, i - 1)),
      m: () => toggleFlag(item.id),
      ...(reviewed && { r: openReview }),
    },
    !reviewing,
  )

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 flex items-center justify-between rounded bg-header px-4 py-2 text-chalk">
        <span>
          {reviewing
            ? t('check.mock.review')
            : t('check.mock.questionOf', { range: firstQuestion === lastQuestion ? firstQuestion : `${firstQuestion}–${lastQuestion}`, total: exam.questions })}
        </span>
        <span className="font-mono" aria-label={t('check.mock.timeRemaining')}>
          {formatClock(remaining)}
        </span>
      </div>

      {reviewing ? (
        <div className="space-y-4">
          <p>
            {unanswered === 0 ? t('check.mock.allAnswered') : t('check.mock.someUnanswered', { count: unanswered })} {t('check.mock.flagged', { count: flagged.size })}
          </p>
          <ol className="grid grid-cols-6 gap-2 sm:grid-cols-10">
            {exam.items.map((i, n) => (
              <li key={i.id}>
                <button
                  onClick={() => {
                    setIndex(n)
                    setReviewing(false)
                  }}
                  className={`w-full rounded border px-2 py-1 text-sm ${answered(i) ? 'border-brand bg-brand/10' : 'border-slate-300 bg-white'} ${
                    flagged.has(i.id) ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  {n + 1}
                  {flagged.has(i.id) ? ' ⚑' : ''}
                </button>
              </li>
            ))}
          </ol>
          <div className="flex justify-between">
            <button onClick={() => setReviewing(false)} className="rounded border px-4 py-2">
              {t('check.mock.backToQuestions')}
            </button>
            <button onClick={submit} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
              {t('check.mock.submit')}
            </button>
          </div>
        </div>
      ) : (
        <>
          <ItemView
            key={item.id}
            item={item}
            response={answers[item.id]!}
            onChange={(r) => {
              setAnswers((a) => ({ ...a, [item.id]: r }))
              setTouched((prev) => new Set(prev).add(item.id))
            }}
            keyboard={item.kind !== 'case'}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button onClick={() => setIndex((i) => i - 1)} disabled={index === 0} className="rounded border px-4 py-2 disabled:opacity-40">
              {t('check.mock.previous')}
            </button>
            <button onClick={() => toggleFlag(item.id)} className="rounded border px-4 py-2">
              {flagged.has(item.id) ? t('check.mock.unflag') : t('check.mock.flag')}
            </button>
            {reviewed && (
              <button onClick={openReview} className="rounded border px-4 py-2">
                {t('check.mock.backToReview')}
              </button>
            )}
            <button onClick={goNext} className="rounded bg-brand px-4 py-2 text-chalk">
              {isLast ? t('check.mock.review') : t('check.mock.next')}
            </button>
          </div>
          <ShortcutHint
            items={[
              ['1–6', t('check.mock.keySelect')],
              ['Enter', isLast ? t('check.mock.keyReview') : t('check.mock.keyNext')],
              ['← →', t('check.mock.keyMove')],
              ['M', t('check.mock.keyFlag')],
              ...(reviewed ? [['R', t('check.mock.keyReview')] satisfies [string, string]] : []),
            ]}
          />
        </>
      )}
    </div>
  )
}

function MockResults({ exam, score, answers, onRestart }: { exam: MockExam; score: MockScore; answers: Answers; onRestart: () => void }) {
  const t = useT()
  const [showReview, setShowReview] = useState(false)
  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">{score.passed ? t('check.mock.pass') : t('check.mock.fail')}</h1>
        <p className="text-lg">
          {interpolate(t('check.mock.scaled', { score: '{score}', pass: EXAM_FORMAT.passScore }), { score: <strong>{score.scaled}</strong> })}
        </p>
        <p>
          {t('check.mock.points', { earned: score.earned, possible: score.possible, percent: t('check.pct', { n: score.percent }) })}
        </p>
        <p className="text-xs text-slate-500">
          {t('check.mock.estimate')}
          {exam.shortfall > 0 && ` ${t('check.mock.fewer', { count: exam.shortfall, full: MOCK.items })}`}
        </p>
        <ScoreTable rows={score.domains} heading={t('check.mock.domainHeading')} />
        <details>
          <summary className="cursor-pointer text-sm text-brand-dark">{t('check.mock.byObjective')}</summary>
          <div className="mt-2">
            <ScoreTable rows={score.groups} heading={t('check.mock.objectiveHeading')} />
          </div>
        </details>
      </section>
      <div className="flex gap-3">
        <button onClick={() => setShowReview((v) => !v)} className="rounded border px-4 py-2">
          {showReview ? t('check.mock.hideAnswers') : t('check.mock.reviewAnswers')}
        </button>
        <button onClick={onRestart} className="rounded bg-brand px-4 py-2 text-chalk">
          {t('check.mock.restart')}
        </button>
      </div>
      {showReview &&
        exam.items.map((item, n) => (
          <section key={item.id} className="border-t border-slate-200 pt-6">
            <p className="mb-2 text-sm text-slate-500">{t('check.mock.screen', { n: n + 1 })}</p>
            <ItemView item={item} response={answers[item.id]!} onChange={() => {}} revealed />
          </section>
        ))}
    </div>
  )
}

function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
