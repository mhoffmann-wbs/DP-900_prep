// German content is stored as overlays: for each English item, a copy holding only
// its text, keyed by id. applyOverlay() lays that text over the English item, so ids,
// answer keys, option order, SQL and links always come from English and can't drift.
// Runs in plain Node too (i18n:check), so it has no imports.

/** String fields an overlay may never change: identity, keys, links, SQL and catalogue ids. */
export const PROTECTED_KEYS = new Set([
  'id',
  'groupId',
  'kind',
  'objectives',
  'objectiveId',
  'sourceLinks',
  'url',
  'href',
  'slug',
  'sql',
  'query',
  'columns',
  'rows',
  'error',
  'bucket',
  'answer',
  'starter',
  'solution',
  'check',
  // Simulator params: ids and enum values the sim code matches on, and seed data shown as the database has it.
  'stage',
  'start',
  'answers',
  'dataset',
  'table',
  'fact',
  'factKey',
  'key',
  'from',
  'to',
  'type',
  'layout',
  'shape',
  'crud',
  'station',
  'district',
  'email',
  'newEmail',
  'firstName',
  'lastName',
  'fileName',
  'tryItems', // question ids from the bank
])

/** In a code drop-down (`code: true`) the template and blanks are SQL, so they stay English. */
const CODE_KEYS = new Set(['template', 'blanks'])

/**
 * Keys that hold ids (a string or a list of strings) in one place and labelled objects in another:
 * question `services` are catalogue ids, a sim's `params.services` are option objects with text.
 */
const ID_WHEN_STRINGS = new Set(['services', 'existing', 'needs', 'access'])
const isIds = (value: unknown) => typeof value === 'string' || (Array.isArray(value) && value.every((v) => typeof v === 'string'))

/** Whether `key` of the English object `owner` is off limits for translation. */
function isProtected(owner: unknown, key: string): boolean {
  if (PROTECTED_KEYS.has(key)) return true
  if (ID_WHEN_STRINGS.has(key)) return !!owner && typeof owner === 'object' && isIds((owner as Record<string, unknown>)[key])
  // A "which service?" drill card (it has a prompt) lists distractor service ids; in match and order items they are text.
  if (key === 'distractors' && !!owner && typeof owner === 'object' && 'prompt' in owner) return true
  return CODE_KEYS.has(key) && !!owner && typeof owner === 'object' && (owner as { code?: unknown }).code === true
}

type Json = string | number | boolean | null | Json[] | { [key: string]: Json }
export type Overlay = { id: string; srcHash: string; [key: string]: Json }

/** Every translatable string in an item, in a stable order. */
export function textLeaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((v, i) => textLeaves(v, `${path}[${i}]`))
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .filter((k) => !isProtected(value, k))
      .flatMap((k) => textLeaves((value as Record<string, unknown>)[k], path ? `${path}.${k}` : k))
  }
  return []
}

/** FNV-1a over the item's English text: an overlay records it, and a change marks the overlay stale. */
export function textHash(item: unknown): string {
  let h = 0x811c9dc5
  for (const [path, text] of textLeaves(item)) {
    for (const ch of `${path}\u0000${text}\u0001`) {
      h ^= ch.codePointAt(0)!
      h = Math.imul(h, 0x01000193) >>> 0
    }
  }
  return h.toString(16).padStart(8, '0')
}

export type OverlayResult<T> =
  { status: 'translated'; value: T } | { status: 'missing' | 'stale'; value: T } | { status: 'invalid'; value: T; problems: string[] }

/**
 * Lays `overlay` over `base`. Anything short of a clean, current overlay gives back
 * the English item whole: a half-translated item is worse than an English one.
 */
export function applyOverlay<T>(base: T, overlay: Overlay | undefined): OverlayResult<T> {
  if (!overlay) return { status: 'missing', value: base }
  const problems = overlayProblems(base, overlay)
  if (problems.length) return { status: 'invalid', value: base, problems }
  if (overlay.srcHash !== textHash(base)) return { status: 'stale', value: base }
  return { status: 'translated', value: merge(base, overlay) as T }
}

/** What's wrong with an overlay's shape, in words; empty if it fits its item. */
export function overlayProblems(base: unknown, overlay: Overlay): string[] {
  const problems: string[] = []
  if (!base || typeof base !== 'object') return ['the English item is missing']
  if ((base as { id?: unknown }).id !== overlay.id) problems.push(`id ${overlay.id} does not match ${(base as { id?: unknown }).id}`)
  if (typeof overlay.srcHash !== 'string') problems.push('srcHash is missing')
  const { id: _, srcHash: __, ...body } = overlay
  checkObject(base as Record<string, unknown>, body, '', problems)
  return problems
}

function checkObject(base: Record<string, unknown>, over: Record<string, Json>, path: string, problems: string[]) {
  for (const k of Object.keys(over)) {
    const at = path ? `${path}.${k}` : k
    if (isProtected(base, k)) problems.push(`${at} may not be translated`)
    else check(base[k], over[k]!, at, problems)
  }
}

function check(base: unknown, over: Json, path: string, problems: string[]) {
  if (base === undefined) return void problems.push(`${path} does not exist in English`)
  if (typeof base === 'string') {
    if (typeof over !== 'string' || !over.trim()) problems.push(`${path} must be non-empty text`)
    return
  }
  if (Array.isArray(base)) {
    if (!Array.isArray(over)) return void problems.push(`${path} must be a list`)
    if (over.length !== base.length) return void problems.push(`${path} has ${over.length} entries, English has ${base.length}`)
    over.forEach((v, i) => {
      // null keeps the English entry (e.g. a number or a protected object in a list).
      if (v !== null) check(base[i], v, `${path}[${i}]`, problems)
    })
    return
  }
  if (base && typeof base === 'object') {
    if (!over || typeof over !== 'object' || Array.isArray(over)) return void problems.push(`${path} must be an object`)
    return checkObject(base as Record<string, unknown>, over, path, problems)
  }
  problems.push(`${path} is not text in English`)
}

function merge(base: unknown, over: Json | undefined): unknown {
  if (over === undefined || over === null) return base
  if (typeof base === 'string') return over
  if (Array.isArray(base)) return base.map((v, i) => merge(v, (over as Json[])[i]))
  if (base && typeof base === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(base)) out[k] = isProtected(base, k) ? v : merge(v, (over as Record<string, Json>)[k])
    remapAnswer(base as Record<string, unknown>, out)
    return out
  }
  return base
}

/**
 * Drop-down blanks store their answer as the option's text. When the options are
 * translated, the answer follows its English option by position.
 */
function remapAnswer(base: Record<string, unknown>, out: Record<string, unknown>) {
  const { options, answer } = base
  if (typeof answer !== 'string' || !Array.isArray(options) || !options.every((o) => typeof o === 'string')) return
  const at = (options as string[]).indexOf(answer)
  if (at >= 0) out.answer = (out.options as string[])[at]
}

/** Makes an overlay skeleton for an item: its text, ready to be translated, with the current hash. */
export function overlayTemplate(item: { id: string }): Overlay {
  const pick = (value: unknown): Json | undefined => {
    if (typeof value === 'string') return value
    if (Array.isArray(value)) {
      const parts = value.map(pick)
      return parts.every((p) => p === undefined) ? undefined : parts.map((p) => (p === undefined ? null : p))
    }
    if (value && typeof value === 'object') {
      const entries = Object.entries(value)
        .filter(([k]) => !isProtected(value, k))
        .map(([k, v]) => [k, pick(v)] as const)
        .filter(([, v]) => v !== undefined)
      return entries.length ? (Object.fromEntries(entries) as Json) : undefined
    }
    return undefined
  }
  const body = (pick(item) ?? {}) as Record<string, Json>
  return { ...body, id: item.id, srcHash: textHash(item) }
}
