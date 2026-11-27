// Scores a finished mock exam like the official report: pass/fail, a scaled
// score (a linear estimate), and results per domain ("skill area"), plus per
// objective group. Scores are in points, because most multi-part questions earn
// partial credit.
import { DOMAINS, EXAM_FORMAT, GROUPS, estimateScaledScore } from '../content/blueprint'
import type { Item } from '../content/schema'
import { type Points, sumPoints } from './grade'

export interface ScoreRow {
  id: string
  label: string
  earned: number
  possible: number
}

export interface MockScore {
  earned: number
  possible: number
  percent: number
  /** Estimate on the 1–1,000 scale; always label it as one. */
  scaled: number
  passed: boolean
  domains: ScoreRow[]
  groups: ScoreRow[]
}

export const percent = (earned: number, possible: number) => (possible === 0 ? 0 : Math.round((earned / possible) * 100))

/** `points(item)` gives the points per scored question (see scoreParts). */
export function scoreMock(items: readonly Item[], points: (item: Item) => Points[]): MockScore {
  const row = (id: string, label: string, xs: readonly Item[]): ScoreRow => ({ id, label, ...sumPoints(xs.flatMap(points)) })
  const domains = DOMAINS.map((d) => row(d.id, d.title, items.filter((i) => i.groupId.startsWith(`${d.id}.`))))
  const groups = GROUPS.map((g) => row(g.id, g.title, items.filter((i) => i.groupId === g.id))).filter((r) => r.possible > 0)
  const all = row('all', 'All', items)
  const scaled = all.possible ? estimateScaledScore(all.earned / all.possible) : EXAM_FORMAT.scaleMin
  return {
    earned: all.earned,
    possible: all.possible,
    percent: percent(all.earned, all.possible),
    scaled,
    passed: scaled >= EXAM_FORMAT.passScore,
    domains,
    groups,
  }
}
