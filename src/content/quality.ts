// Anti-giveaway checks for the question bank (PLAN.md §4). Each check returns a
// list of human-readable problems; an empty list means the bank passes.
import type { CasePart, Item } from './schema'

/** Share limits only apply once a pool is big enough for shares to mean anything. */
export const MIN_POOL_FOR_SHARES = 12
export const MAX_SHARE = 0.4
/** The key should still be the longest option sometimes, or "never pick the longest" becomes a hint. */
export const MIN_LONGEST_SHARE = 0.15
/** Yes/no sets whose statements are all Yes or all No. */
export const MAX_UNIFORM_YESNO_SHARE = 0.25

const LETTERS = 'ABCDEF'

type Single = Extract<CasePart, { kind: 'single' }>
type YesNo = Extract<CasePart, { kind: 'yesno' }>

/** Every question of a kind, including case-study parts. */
function questionsOf<K extends CasePart['kind']>(items: Item[], kind: K): Extract<CasePart, { kind: K }>[] {
  const all: CasePart[] = items.flatMap((i) => (i.kind === 'case' ? i.parts : i.kind === 'match' || i.kind === 'order' ? [] : [i]))
  return all.filter((q): q is Extract<CasePart, { kind: K }> => q.kind === kind)
}

export const keyLetter = (q: Single) => LETTERS[q.options.findIndex((o) => o.correct)]!

const pct = (share: number) => `${Math.round(share * 100)}%`

/** No answer letter may be the key of more than 40% of single-select questions. */
export function keyLetterBalance(items: Item[]): string[] {
  const pool = questionsOf(items, 'single')
  if (pool.length < MIN_POOL_FOR_SHARES) return []
  const counts = new Map<string, number>()
  for (const q of pool) counts.set(keyLetter(q), (counts.get(keyLetter(q)) ?? 0) + 1)
  return [...counts]
    .filter(([, n]) => n / pool.length > MAX_SHARE)
    .map(([letter, n]) => `key ${letter} is correct in ${n}/${pool.length} single-select questions (max ${pct(MAX_SHARE)})`)
}

/** The key is the strictly longest option in 15–40% of single-select questions. */
export function keyIsLongest(items: Item[]): string[] {
  const pool = questionsOf(items, 'single')
  if (pool.length < MIN_POOL_FOR_SHARES) return []
  const longest = pool.filter((q) => {
    const key = q.options.find((o) => o.correct)!.text.length
    return q.options.every((o) => o.correct || o.text.length < key)
  }).length
  const share = longest / pool.length
  const where = `key is the longest option in ${longest}/${pool.length} single-select questions`
  if (share > MAX_SHARE) return [`${where} (max ${pct(MAX_SHARE)})`]
  if (share < MIN_LONGEST_SHARE) return [`${where} (min ${pct(MIN_LONGEST_SHARE)})`]
  return []
}

/** At most 25% of yes/no sets may be all Yes or all No. */
export function yesnoBalance(items: Item[]): string[] {
  const pool: YesNo[] = questionsOf(items, 'yesno')
  if (pool.length < MIN_POOL_FOR_SHARES) return []
  const uniform = pool.filter((q) => new Set(q.statements.map((s) => s.answer)).size === 1).length
  return uniform / pool.length > MAX_UNIFORM_YESNO_SHARE
    ? [`${uniform}/${pool.length} yes/no sets are all Yes or all No (max ${pct(MAX_UNIFORM_YESNO_SHARE)})`]
    : []
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()

/** What makes an item distinct: yes/no and dropdown stems are boilerplate, so their content counts. */
function fingerprint(item: Item): string {
  switch (item.kind) {
    case 'yesno':
      return item.statements.map((s) => s.text).join('|')
    case 'dropdown':
      return item.template
    case 'match':
      return `${item.stem}|${item.pairs.map((p) => p.target).join('|')}`
    case 'order':
      return `${item.stem}|${item.steps.join('|')}`
    case 'case':
      return item.scenario.map((s) => s.body).join('|')
    default:
      return item.stem
  }
}

/** Items (case studies: scenarios) must be unique. */
export function duplicateStems(items: Item[]): string[] {
  const seen = new Map<string, string>()
  const problems: string[] = []
  for (const item of items) {
    const key = norm(fingerprint(item))
    const other = seen.get(key)
    if (other) problems.push(`${item.id} duplicates ${other}`)
    else seen.set(key, item.id)
  }
  return problems
}

const LETTER_REF = /\b([Oo]ption|[Aa]nswer|[Cc]hoice|Antwort|Auswahl)\s+[A-F]\b|\([A-F]\)|\b[A-F]\)\s/

function explanationTexts(q: Item | CasePart): string[] {
  switch (q.kind) {
    case 'single':
    case 'multi':
      return [q.explanation, ...q.options.map((o) => o.rationale)]
    case 'yesno':
      return [q.explanation, ...q.statements.map((s) => s.rationale)]
    case 'case':
      return q.parts.flatMap(explanationTexts)
    default:
      return [q.explanation]
  }
}

/** Explanations and rationales must not cite option letters, so options can be reordered. */
export function letterReferences(items: Item[]): string[] {
  return items.flatMap((item) => (explanationTexts(item).some((t) => LETTER_REF.test(t)) ? [`${item.id} refers to an option letter`] : []))
}

export const QUALITY_CHECKS = { keyLetterBalance, keyIsLongest, yesnoBalance, duplicateStems, letterReferences }
