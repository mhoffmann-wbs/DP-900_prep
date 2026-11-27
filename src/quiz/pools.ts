// Which items the learner practises, given the extended-kinds toggle, and the
// blueprint weight of each objective group.
import { DOMAINS, GROUPS, groupsOf, weightMid } from '../content/blueprint'
import { type Item, isExtended } from '../content/schema'

/** The practice pool: matching, build-list and case-study items only when the learner wants them. */
export function practicePool(bank: readonly Item[], extended: boolean): Item[] {
  return extended ? [...bank] : bank.filter((i) => !isExtended(i))
}

/**
 * Blueprint weight of each group: its domain's weight midpoint shared among the
 * domain's groups by bullet count (the same split as the question targets).
 */
export function groupWeights(): Map<string, number> {
  const weights = new Map<string, number>()
  for (const d of DOMAINS) {
    const groups = groupsOf(d.id)
    const objectives = groups.reduce((n, t) => n + t.objectives.length, 0)
    for (const t of groups) weights.set(t.id, (weightMid(d) * t.objectives.length) / objectives)
  }
  return weights
}

export const domainOf = (groupId: string) => GROUPS.find((t) => t.id === groupId)!.domainId
