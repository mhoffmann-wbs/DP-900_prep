// Learner responses and partial-credit grading for every item kind. Microsoft
// gives "one point for each correctly answered component" on most multi-part
// questions, so each scored question earns points; a case study is graded per
// part, each part being one scored question, as on the exam.
import { type CasePart, type Item, maxPoints } from '../content/schema'

export type PartResponse =
  | { kind: 'single'; choice: number | null }
  | { kind: 'multi'; choices: number[] }
  /** One answer per statement (null = not answered yet). */
  | { kind: 'yesno'; answers: (boolean | null)[] }
  /** The option picked for each blank ('' = none yet). */
  | { kind: 'dropdown'; picks: string[] }

export type Response =
  | PartResponse
  /** The value placed on each target, by target index ('' = none yet). */
  | { kind: 'match'; picks: string[] }
  /**
   * `order`: indexes into the candidates (the steps, then the distractors) in the
   * learner's answer list. `offered`: every candidate in the order the source
   * list shows them.
   */
  | { kind: 'order'; order: number[]; offered: number[] }
  | { kind: 'case'; parts: PartResponse[] }

export interface Points {
  earned: number
  possible: number
}

/** Steps followed by distractors: what an ordering item's indexes point into. */
export const orderCandidates = (item: Extract<Item, { kind: 'order' }>) => [...item.steps, ...(item.distractors ?? [])]

function emptyPart(q: CasePart): PartResponse {
  switch (q.kind) {
    case 'single':
      return { kind: 'single', choice: null }
    case 'multi':
      return { kind: 'multi', choices: [] }
    case 'yesno':
      return { kind: 'yesno', answers: q.statements.map(() => null) }
    case 'dropdown':
      return { kind: 'dropdown', picks: q.blanks.map(() => '') }
  }
}

/**
 * A blank response. An ordering item without distractors starts with every step
 * in the answer list (in `offered` order); with distractors the learner picks
 * steps from `offered` into an empty list.
 */
export function emptyResponse(item: Item, offered?: number[]): Response {
  switch (item.kind) {
    case 'match':
      return { kind: 'match', picks: item.pairs.map(() => '') }
    case 'order': {
      const all = offered ?? orderCandidates(item).map((_, i) => i)
      return { kind: 'order', order: item.distractors?.length ? [] : all, offered: all }
    }
    case 'case':
      return { kind: 'case', parts: item.parts.map(emptyPart) }
    default:
      return emptyPart(item)
  }
}

function partAnswered(q: CasePart, r: Response | undefined): boolean {
  if (!r || r.kind !== q.kind) return false
  switch (r.kind) {
    case 'single':
      return r.choice !== null
    case 'multi':
      return q.kind === 'multi' && r.choices.length === q.select
    case 'yesno':
      return r.answers.every((a) => a !== null)
    case 'dropdown':
      return r.picks.every((p) => p !== '')
    default:
      return false
  }
}

/** Whether the learner has given an answer that can be checked. */
export function isAnswered(item: Item, r: Response): boolean {
  switch (item.kind) {
    case 'match':
      return r.kind === 'match' && r.picks.every((p) => p !== '')
    case 'order':
      return r.kind === 'order' && r.order.length === item.steps.length
    case 'case':
      return r.kind === 'case' && item.parts.every((p, i) => partAnswered(p, r.parts[i]))
    default:
      return partAnswered(item, r)
  }
}

/** Points for one question. Wrong picks cost nothing: there is no penalty for guessing. */
export function partPoints(q: CasePart, r: Response | undefined): Points {
  const possible = maxPoints(q)
  const of = (earned: number) => ({ earned, possible })
  if (!r || r.kind !== q.kind) return of(0)
  switch (q.kind) {
    case 'single':
      return of(r.kind === 'single' && r.choice !== null && q.options[r.choice]?.correct ? 1 : 0)
    case 'multi':
      return of(r.kind === 'multi' ? r.choices.filter((c) => q.options[c]?.correct).length : 0)
    case 'yesno':
      return of(r.kind === 'yesno' ? q.statements.filter((s, i) => r.answers[i] === s.answer).length : 0)
    case 'dropdown':
      return of(r.kind === 'dropdown' ? q.blanks.filter((b, i) => r.picks[i] === b.answer).length : 0)
  }
}

/** Points per scored question: a case study gives one entry per part, every other item one. */
export function scoreParts(item: Item, r: Response): Points[] {
  switch (item.kind) {
    case 'match':
      return [{ earned: r.kind === 'match' ? item.pairs.filter((p, i) => r.picks[i] === p.value).length : 0, possible: item.pairs.length }]
    case 'order': {
      const right = r.kind === 'order' && r.order.length === item.steps.length && r.order.every((step, i) => step === i)
      return [{ earned: right ? 1 : 0, possible: 1 }]
    }
    case 'case':
      return item.parts.map((p, i) => partPoints(p, r.kind === 'case' ? r.parts[i] : undefined))
    default:
      return [partPoints(item, r)]
  }
}

/** Full marks on every scored question. Practice stats, streaks and mastery use this. */
export const grade = (item: Item, r: Response) => scoreParts(item, r).every((p) => p.earned === p.possible)

export const sumPoints = (points: readonly Points[]): Points =>
  points.reduce((a, p) => ({ earned: a.earned + p.earned, possible: a.possible + p.possible }), { earned: 0, possible: 0 })
