import { useEffect, useId, useRef, useState } from 'react'
import { GROUP_BY_ID } from '../content/blueprint'
import { BLANK, type CasePart, type Item } from '../content/schema'
import { EnglishOnly } from '../components/EnglishOnly'
import { Inline } from '../components/Inline'
import { useEnglishOnly } from '../i18n/content'
import { type PartResponse, type Points, type Response, orderCandidates, partPoints, scoreParts, sumPoints } from './grade'
import { type ShortcutMap, useShortcuts } from './shortcuts'
import { useT } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'
import { useCatalog } from '../i18n/catalog'

const LETTERS = 'ABCDEF'

/** Microsoft's names for the formats, as the exam-duration page lists them (English; see KIND_KEYS for translation). */
export const KIND_LABELS: Record<Item['kind'], string> = {
  single: 'Multiple choice',
  multi: 'Multiple answer',
  yesno: 'Yes or no',
  dropdown: 'Complete the sentence',
  match: 'Drag and drop',
  order: 'Build list',
  case: 'Case study',
}

/** UI string keys for the same names, so pages can translate them with t(KIND_KEYS[kind]). */
export const KIND_KEYS: Record<Item['kind'], UiKey> = {
  single: 'quiz.kind.single',
  multi: 'quiz.kind.multi',
  yesno: 'quiz.kind.yesno',
  dropdown: 'quiz.kind.dropdown',
  match: 'quiz.kind.match',
  order: 'quiz.kind.order',
  case: 'quiz.kind.case',
}

const SELECT_KEYS = { 1: 'quiz.select.1', 2: 'quiz.select.2', 3: 'quiz.select.3', 4: 'quiz.select.4' } as const satisfies Record<number, UiKey>

interface Props {
  item: Item
  response: Response
  onChange: (response: Response) => void
  /** When true, inputs lock and the key, every rationale and the explanation are shown. */
  revealed?: boolean
  /** Select options with 1–6 or A–F. Only one ItemView on screen should enable this. */
  keyboard?: boolean
}

type Of<K extends Item['kind']> = Extract<Item, { kind: K }>
type PartOf<K extends CasePart['kind']> = Extract<CasePart, { kind: K }>

export function ItemView({ item, response, onChange, revealed = false, keyboard = false }: Props) {
  const t = useT()
  const cat = useCatalog()
  const group = GROUP_BY_ID.get(item.groupId)!
  const englishOnly = useEnglishOnly(item)
  return (
    <article className="space-y-4" data-item-id={item.id} lang={englishOnly ? 'en' : undefined}>
      <p className="text-xs uppercase tracking-wide text-slate-500" lang={englishOnly ? 'de' : undefined}>
        {t('quiz.item.objective', { id: group.id, title: cat.group(group).title })}
        <span className="normal-case">{t(KIND_KEYS[item.kind])}</span>
        {englishOnly && <EnglishOnly />}
      </p>
      {item.kind === 'case' ? (
        <CaseStudy item={item} response={response} onChange={onChange} revealed={revealed} />
      ) : (
        <>
          <p className="whitespace-pre-line text-lg leading-relaxed">
            <Inline text={item.stem} />
          </p>
          {item.kind === 'match' ? (
            <Match item={item} response={response} onChange={onChange} revealed={revealed} />
          ) : item.kind === 'order' ? (
            <Order item={item} response={response} onChange={onChange} revealed={revealed} />
          ) : (
            <Question question={item} name={item.id} response={response as PartResponse} onChange={onChange} revealed={revealed} keyboard={keyboard} />
          )}
          {revealed && <PointsLine points={sumPoints(scoreParts(item, response))} />}
          {revealed && <Explanation text={item.explanation} />}
        </>
      )}
    </article>
  )
}

/** Partial credit, shown only where an item is worth more than one point. */
function PointsLine({ points }: { points: Points }) {
  const t = useT()
  if (points.possible < 2) return null
  const full = points.earned === points.possible
  return (
    <p className={`text-sm font-semibold ${full ? 'text-green-700' : 'text-red-700'}`}>
      {t('quiz.points', { earned: points.earned, possible: points.possible })}
    </p>
  )
}

function Explanation({ text }: { text: string }) {
  const t = useT()
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h3 className="font-semibold">{t('quiz.explanation')}</h3>
      <p className="mt-1 whitespace-pre-line">
        <Inline text={text} />
      </p>
    </section>
  )
}

/** A right/wrong mark that doesn't rely on colour alone. */
function Verdict({ right }: { right: boolean }) {
  const t = useT()
  return (
    <span className={`mr-1 font-semibold ${right ? 'text-green-700' : 'text-red-700'}`}>
      <span aria-hidden="true">{right ? '✓' : '✗'}</span>
      <span className="sr-only">{right ? t('quiz.right') : t('quiz.wrong')}</span>
    </span>
  )
}

interface QuestionProps<Q extends CasePart = CasePart> {
  question: Q
  /** Groups the inputs; unique per question on screen. */
  name: string
  response: PartResponse
  onChange: (response: PartResponse) => void
  revealed: boolean
  keyboard?: boolean
}

/** The kinds that can stand alone or be a case-study part. */
function Question(props: QuestionProps) {
  const { question } = props
  switch (question.kind) {
    case 'single':
    case 'multi':
      return <Options {...props} question={question} />
    case 'yesno':
      return <YesNo {...props} question={question} />
    case 'dropdown':
      return <Dropdowns {...props} question={question} />
  }
}

function Options({ question, name, response, onChange, revealed, keyboard }: QuestionProps<PartOf<'single' | 'multi'>>) {
  const t = useT()
  const multi = question.kind === 'multi'
  const selected = response.kind === 'multi' ? response.choices : response.kind === 'single' && response.choice !== null ? [response.choice] : []

  function toggle(i: number) {
    if (revealed) return
    if (question.kind === 'single') return onChange({ kind: 'single', choice: i })
    if (selected.includes(i)) return onChange({ kind: 'multi', choices: selected.filter((s) => s !== i) })
    // Like the real exam, don't allow more selections than the question asks for.
    if (selected.length < question.select) onChange({ kind: 'multi', choices: [...selected, i] })
  }

  const keys: ShortcutMap = {}
  question.options.forEach((_, i) => {
    keys[String(i + 1)] = () => toggle(i)
    keys[LETTERS[i]!.toLowerCase()] = () => toggle(i)
  })
  useShortcuts(keys, !!keyboard && !revealed)

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium text-slate-600">{t(SELECT_KEYS[question.kind === 'multi' ? (question.select as 2 | 3 | 4) : 1])}</legend>
      {question.options.map((option, i) => {
        const isSelected = selected.includes(i)
        const tone = !revealed
          ? isSelected
            ? 'border-brand bg-brand/5'
            : 'border-slate-200 bg-white hover:border-slate-400'
          : option.correct
            ? 'border-green-600 bg-green-50'
            : isSelected
              ? 'border-red-600 bg-red-50'
              : 'border-slate-200 bg-white opacity-80'
        return (
          <label key={i} className={`block cursor-pointer rounded-lg border-2 p-3 transition-colors ${tone}`}>
            <span className="flex gap-3">
              <input
                type={multi ? 'checkbox' : 'radio'}
                name={name}
                checked={isSelected}
                disabled={revealed}
                onChange={() => toggle(i)}
                className="mt-1 accent-brand"
              />
              <span className="font-semibold">{LETTERS[i]}.</span>
              <span>
                <Inline text={option.text} />
              </span>
            </span>
            {revealed && (
              <span className="mt-2 block pl-7 text-sm text-slate-700">
                <span className="font-semibold">{option.correct ? '✓ ' : '✗ '}</span>
                <Inline text={option.rationale} />
              </span>
            )}
          </label>
        )
      })}
    </fieldset>
  )
}

function YesNo({ question, name, response, onChange, revealed }: QuestionProps<PartOf<'yesno'>>) {
  const t = useT()
  const answers = response.kind === 'yesno' ? response.answers : question.statements.map(() => null)
  const set = (n: number, value: boolean) => {
    if (!revealed) onChange({ kind: 'yesno', answers: answers.map((a, i) => (i === n ? value : a)) })
  }
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-600">{t('quiz.yesno.hint')}</p>
      {question.statements.map((s, n) => {
        const right = answers[n] === s.answer
        const tone = !revealed ? 'border-slate-200' : right ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'
        return (
          <fieldset key={n} className={`rounded-lg border-2 bg-white p-3 ${tone}`}>
            <legend className="sr-only">{t('quiz.statement', { n: n + 1 })}</legend>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>
                {revealed && <Verdict right={right} />}
                <Inline text={s.text} />
              </span>
              <span className="flex shrink-0 gap-2">
                {[true, false].map((value) => (
                  // Padded and bordered: these are small targets on a phone.
                  <label key={String(value)} className="flex cursor-pointer items-center gap-2 rounded border border-slate-300 px-3 py-2 text-sm">
                    <input
                      type="radio"
                      name={`${name}-s${n}`}
                      checked={answers[n] === value}
                      disabled={revealed}
                      onChange={() => set(n, value)}
                      className="accent-brand"
                    />
                    {value ? t('quiz.yes') : t('quiz.no')}
                  </label>
                ))}
              </span>
            </div>
            {revealed && (
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-semibold">{s.answer ? t('quiz.yesDot') : t('quiz.noDot')}</span>
                <Inline text={s.rationale} />
              </p>
            )}
          </fieldset>
        )
      })}
    </div>
  )
}

function Dropdowns({ question, response, onChange, revealed }: QuestionProps<PartOf<'dropdown'>>) {
  const t = useT()
  const picks = response.kind === 'dropdown' ? response.picks : question.blanks.map(() => '')
  const set = (n: number, value: string) => onChange({ kind: 'dropdown', picks: picks.map((p, i) => (i === n ? value : p)) })
  // split() with a capturing group keeps the blank numbers at the odd indexes.
  const pieces = question.template.split(BLANK)
  const body = pieces.map((piece, i) => {
    if (i % 2 === 0) return question.code ? piece : <Inline key={i} text={piece} />
    const n = Number(piece) - 1
    const blank = question.blanks[n]!
    const right = picks[n] === blank.answer
    return (
      <span key={i} className="inline-flex flex-wrap items-center gap-1 align-baseline">
        {revealed && <Verdict right={right} />}
        <select
          aria-label={t('quiz.blank', { n: n + 1 })}
          value={picks[n]}
          disabled={revealed}
          onChange={(e) => set(n, e.target.value)}
          className={`max-w-full rounded border-2 bg-white px-1 py-1 font-sans text-sm text-slate-900 ${!revealed ? 'border-slate-300' : right ? 'border-green-600' : 'border-red-600'}`}
        >
          <option value="">{t('quiz.choose')}</option>
          {blank.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        {revealed && !right && <span className="text-sm font-semibold text-green-700">→ {blank.answer}</span>}
      </span>
    )
  })
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-slate-600">{t('quiz.dropdown.hint')}</p>
      {question.code ? (
        <pre className="whitespace-pre-wrap rounded-lg bg-code p-4 font-mono text-sm leading-loose text-chalk">{body}</pre>
      ) : (
        <p className="rounded-lg border border-slate-200 bg-white p-4 leading-loose">{body}</p>
      )}
    </div>
  )
}

function CaseStudy({ item, response, onChange, revealed = false }: { item: Of<'case'> } & Omit<Props, 'item' | 'keyboard'>) {
  const t = useT()
  const parts = response.kind === 'case' ? response.parts : []
  const setPart = (n: number, r: PartResponse) => onChange({ kind: 'case', parts: parts.map((p, i) => (i === n ? r : p)) })
  const [tab, setTab] = useState(0)
  const id = useId()
  return (
    <div className="space-y-6">
      <section className="rounded-lg border-l-4 border-accent bg-white p-4">
        <div role="tablist" aria-label={t('quiz.case.tablist')} className="flex flex-wrap gap-1 border-b border-slate-200">
          {item.scenario.map((s, i) => (
            <button
              key={s.heading}
              type="button"
              role="tab"
              id={`${id}-tab${i}`}
              aria-selected={tab === i}
              aria-controls={`${id}-panel`}
              onClick={() => setTab(i)}
              className={`-mb-px rounded-t border-b-2 px-3 py-1 text-sm ${tab === i ? 'border-brand font-semibold' : 'border-transparent text-slate-600'}`}
            >
              {s.heading}
            </button>
          ))}
        </div>
        <p id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab${tab}`} className="mt-3 whitespace-pre-line leading-relaxed">
          <Inline text={item.scenario[tab]!.body} />
        </p>
      </section>
      {item.parts.map((part, n) => (
        <section key={n} className="space-y-3" aria-label={t('quiz.case.part', { n: n + 1, total: item.parts.length })}>
          <p className="text-lg leading-relaxed">
            <span className="mr-2 text-sm font-semibold text-slate-500">
              {n + 1}/{item.parts.length}
            </span>
            <Inline text={part.stem} />
          </p>
          <Question question={part} name={`${item.id}-${n}`} response={parts[n]!} onChange={(r) => setPart(n, r)} revealed={revealed} />
          {revealed && <PartVerdict points={partPoints(part, parts[n])} />}
          {revealed && <Explanation text={part.explanation} />}
        </section>
      ))}
    </div>
  )
}

function PartVerdict({ points }: { points: Points }) {
  const t = useT()
  const full = points.earned === points.possible
  return (
    <p className={`text-sm font-semibold ${full ? 'text-green-700' : 'text-red-700'}`}>
      {full ? t('quiz.correct') : t('quiz.notQuite')}
      {points.possible > 1 && t('quiz.partPoints', { earned: points.earned, possible: points.possible })}
    </p>
  )
}

function Match({ item, response, onChange, revealed }: { item: Of<'match'> } & Omit<Props, 'item' | 'keyboard'>) {
  const t = useT()
  const picks = response.kind === 'match' ? response.picks : item.pairs.map(() => '')
  // Alphabetical and de-duplicated, so the list order never gives away which value belongs where.
  const values = [...new Set([...item.pairs.map((p) => p.value), ...(item.distractors ?? [])])].sort((a, b) => a.localeCompare(b))
  const set = (n: number, value: string) => onChange({ kind: 'match', picks: picks.map((p, i) => (i === n ? value : p)) })
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-600">
        {t('quiz.match.choose')}
        {item.reuseValues ? t('quiz.match.reuse') : t('quiz.match.once')}
        {t('quiz.match.points')}
      </p>
      <ul className="space-y-2">
        {item.pairs.map((pair, n) => {
          const right = picks[n] === pair.value
          const tone = !revealed ? 'border-slate-200' : right ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'
          return (
            <li key={n} className={`rounded-lg border-2 bg-white p-3 ${tone}`}>
              <label className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  {revealed && <Verdict right={right} />}
                  <Inline text={pair.target} />
                </span>
                <select
                  aria-label={t('quiz.match.valueFor', { target: pair.target })}
                  value={picks[n]}
                  disabled={revealed}
                  onChange={(e) => set(n, e.target.value)}
                  className="w-full min-w-0 rounded border border-slate-300 bg-white px-2 py-2 text-sm sm:w-auto sm:max-w-xs sm:py-1"
                >
                  <option value="">{t('quiz.choose')}</option>
                  {values.map((v) => (
                    // A value placed on another target is used up, unless values may repeat.
                    <option key={v} value={v} disabled={!item.reuseValues && picks.some((p, i) => i !== n && p === v)}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              {revealed && !right && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">{t('quiz.match.correct')}</span>
                  <Inline text={pair.value} />
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Order({ item, response, onChange, revealed }: { item: Of<'order'> } & Omit<Props, 'item' | 'keyboard'>) {
  const t = useT()
  const candidates = orderCandidates(item)
  const order = response.kind === 'order' ? response.order : item.steps.map((_, i) => i)
  const offered = response.kind === 'order' ? response.offered : candidates.map((_, i) => i)
  // With distractors, the learner builds the list from a source list, as on the exam.
  const picking = (item.distractors?.length ?? 0) > 0
  const available = offered.filter((c) => !order.includes(c))
  const set = (next: number[]) => onChange({ kind: 'order', order: next, offered })
  const [dragging, setDragging] = useState<number | null>(null)
  // Read out by screen readers after each change, since the lists change silently.
  const [announcement, setAnnouncement] = useState('')
  // After a button move, focus follows the moved step (to the same button, or the other one at an edge).
  const list = useRef<HTMLOListElement>(null)
  const [refocus, setRefocus] = useState<{ step: number; dir: 'up' | 'down' } | null>(null)
  useEffect(() => {
    if (!refocus || !list.current) return
    const row = list.current.querySelector(`[data-step="${refocus.step}"]`)
    const wanted = row?.querySelector<HTMLButtonElement>(`[data-dir="${refocus.dir}"]:not(:disabled)`)
    ;(wanted ?? row?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus()
    setRefocus(null)
  }, [refocus])
  const move = (from: number, to: number) => {
    if (revealed || to < 0 || to >= order.length || from === to) return
    const next = [...order]
    const [step] = next.splice(from, 1)
    next.splice(to, 0, step!)
    set(next)
    setAnnouncement(t('quiz.order.moved', { step: candidates[step!]!, pos: to + 1, total: order.length }))
    return step!
  }
  const nudge = (pos: number, dir: 'up' | 'down') => {
    const step = move(pos, dir === 'up' ? pos - 1 : pos + 1)
    if (step !== undefined) setRefocus({ step, dir })
  }
  const add = (c: number) => {
    if (revealed || order.length >= item.steps.length) return
    set([...order, c])
    setAnnouncement(t('quiz.order.added', { step: candidates[c]!, pos: order.length + 1 }))
  }
  const remove = (c: number) => {
    if (revealed) return
    set(order.filter((x) => x !== c))
    setAnnouncement(t('quiz.order.removed', { step: candidates[c]! }))
  }
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-600">
        {picking
          ? t('quiz.order.pick', { n: item.steps.length })
          : t('quiz.order.drag')}
      </p>
      {picking && !revealed && (
        <section aria-label={t('quiz.order.actions')} className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('quiz.order.actions')}</h3>
          <ul className="space-y-1">
            {available.map((c) => (
              <li key={c} className="flex items-center gap-2 rounded border-2 border-slate-200 bg-white px-2 py-1">
                <span className="min-w-0 flex-1 break-words">
                  <Inline text={candidates[c]!} />
                </span>
                <button
                  type="button"
                  aria-label={t('quiz.order.addLabel', { step: candidates[c]! })}
                  disabled={order.length >= item.steps.length}
                  onClick={() => add(c)}
                  className="h-10 shrink-0 rounded border px-3 text-sm disabled:opacity-30"
                >
                  {t('quiz.order.add')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {picking && <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{t('quiz.order.answerArea')}</h3>}
      <ol ref={list} className="space-y-1" aria-label={t('quiz.order.stepsLabel')}>
        {order.map((c, pos) => {
          const right = c === pos
          const tone = !revealed ? 'cursor-grab border-slate-200 hover:border-slate-400' : right ? 'border-green-600' : 'border-red-600'
          return (
            <li
              key={c}
              data-step={c}
              draggable={!revealed}
              onDragStart={() => setDragging(pos)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragging !== null) move(dragging, pos)
                setDragging(null)
              }}
              className={`flex items-center gap-2 rounded border-2 bg-white px-2 py-1 ${tone} ${dragging === pos ? 'opacity-50' : ''}`}
            >
              <span className="w-5 shrink-0 text-right text-xs text-slate-500" aria-hidden="true">
                {pos + 1}
              </span>
              <span className="min-w-0 flex-1 break-words">
                {revealed && <Verdict right={right} />}
                <Inline text={candidates[c]!} />
              </span>
              {!revealed && (
                <span className="flex shrink-0 gap-1">
                  {(['up', 'down'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      data-dir={dir}
                      aria-label={t(dir === 'up' ? 'quiz.order.moveUp' : 'quiz.order.moveDown', { step: candidates[c]! })}
                      disabled={dir === 'up' ? pos === 0 : pos === order.length - 1}
                      onClick={() => nudge(pos, dir)}
                      className="h-10 w-10 rounded border disabled:opacity-30"
                    >
                      {dir === 'up' ? '↑' : '↓'}
                    </button>
                  ))}
                  {picking && (
                    <button
                      type="button"
                      aria-label={t('quiz.order.removeLabel', { step: candidates[c]! })}
                      onClick={() => remove(c)}
                      className="h-10 w-10 rounded border"
                    >
                      ×
                    </button>
                  )}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {picking && order.length === 0 && !revealed && <p className="text-sm text-slate-500">{t('quiz.order.none')}</p>}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      {revealed && (
        <div className="space-y-1 text-sm">
          <p className="font-semibold">{t('quiz.order.correctOrder')}</p>
          <ol className="list-decimal pl-6">
            {item.steps.map((s) => (
              <li key={s}>
                <Inline text={s} />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
