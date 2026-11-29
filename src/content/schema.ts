// Zod schema for question-bank items. Items live as JSON arrays in
// src/content/questions/<groupId>.json and are rendered generically.
// Cross-checks against the blueprint and the service catalog (group, objective
// and service ids) live in the content tests, so this file stays independent
// of that data.
import { z } from 'zod'

const nonEmpty = z.string().trim().min(1)

const GROUP_ID = /^[1-4]\.[1-4]$/

const option = z.object({
  text: nonEmpty,
  correct: z.boolean(),
  /** Why this option is right, or why it misses the stated requirement. */
  rationale: nonEmpty,
})

export const COUNT_WORDS = ['', 'ONE', 'TWO', 'THREE', 'FOUR'] as const

/** Fields every question has, including case-study parts. */
const questionBase = {
  /** Bullet ids this question tests, e.g. ["2.1.2"]. */
  objectives: z.array(z.string().regex(/^[1-4]\.[1-4]\.\d+$/)).min(1),
  stem: nonEmpty,
  explanation: nonEmpty,
}

const singleBody = z.object({
  ...questionBase,
  kind: z.literal('single'),
  options: z.array(option).length(4),
})

const multiBody = z.object({
  ...questionBase,
  kind: z.literal('multi'),
  /** How many options to pick; the stem must say "(Select TWO.)" etc. */
  select: z.number().int().min(2).max(3),
  options: z.array(option).min(5).max(6),
})

/** Hot area, statement form: each statement is answered Yes or No. */
const yesnoBody = z.object({
  ...questionBase,
  kind: z.literal('yesno'),
  statements: z.array(z.object({ text: nonEmpty, answer: z.boolean(), rationale: nonEmpty })).length(3),
})

/** The `{{n}}` placeholders in a dropdown template, in order of appearance. */
export const BLANK = /\{\{(\d)\}\}/g

/** Hot area, sentence-completion form: each `{{n}}` in `template` is a dropdown. */
const dropdownBody = z.object({
  ...questionBase,
  kind: z.literal('dropdown'),
  /** A sentence or SQL snippet with placeholders {{1}}, {{2}}… */
  template: nonEmpty,
  /** Render the template as code (SQL) rather than prose. Code templates are run with the answers filled in (§5). */
  code: z.boolean().optional(),
  /** T-SQL-only syntax that Postgres can't run: the completed template isn't executed. */
  tsql: z.literal(true).optional(),
  blanks: z.array(z.object({ options: z.array(nonEmpty).min(3).max(4), answer: nonEmpty })).min(1).max(3),
})

/**
 * A check run against the Brightspoke seed database in tests. `query` defaults
 * to a code dropdown's completed template. Without `rows` or `error`, the query
 * only has to run.
 */
const sqlCheck = z
  .object({
    query: nonEmpty.optional(),
    /** Column names of the last result set, if they matter. */
    columns: z.array(z.string()).optional(),
    /** The last result set, every value as Postgres prints it. */
    rows: z.array(z.array(z.string().nullable())).optional(),
    /** Compare rows in order (when the query has ORDER BY). */
    ordered: z.boolean().optional(),
    /** Text the expected error message contains. */
    error: nonEmpty.optional(),
  })
  .refine((c) => !(c.rows && c.error), 'a check expects rows or an error, not both')

const base = {
  /** `${groupId}-NNN`, e.g. "2.1-014". */
  id: z.string().regex(/^[1-4]\.[1-4]-\d{3}$/),
  groupId: z.string().regex(GROUP_ID),
  /** Catalog ids of the Azure and Microsoft services the item is about (services.ts). */
  services: z.array(z.string()).optional(),
  /** Microsoft pages backing facts such as limits, tiers, prices or product status. */
  sourceLinks: z.array(z.url()).optional(),
  sql: sqlCheck.optional(),
}

const single = singleBody.extend(base)
const multi = multiBody.extend(base)
const yesno = yesnoBody.extend(base)
const dropdown = dropdownBody.extend(base)

/** Drag and drop: each target gets one value. */
const match = z.object({
  ...base,
  ...questionBase,
  kind: z.literal('match'),
  pairs: z.array(z.object({ target: nonEmpty, value: nonEmpty })).min(3).max(5),
  /** Extra values that fit no target. */
  distractors: z.array(nonEmpty).max(3).optional(),
  /** Values may be used more than once (the stem must say so). */
  reuseValues: z.boolean().optional(),
})

/** Build list: arrange steps, optionally picked from a longer list. */
const order = z.object({
  ...base,
  ...questionBase,
  kind: z.literal('order'),
  /** The steps in the correct order; the learner starts from a scrambled order. */
  steps: z.array(nonEmpty).min(3).max(6),
  /** Steps that belong in no position. */
  distractors: z.array(nonEmpty).max(3).optional(),
})

const casePart = z.discriminatedUnion('kind', [singleBody, multiBody, yesnoBody, dropdownBody])

const caseStudy = z.object({
  ...base,
  kind: z.literal('case'),
  /** Tabs shown above every part, e.g. Overview, Existing environment, Requirements. */
  scenario: z.array(z.object({ heading: nonEmpty, body: nonEmpty })).min(1).max(4),
  parts: z.array(casePart).min(3).max(5),
})

type Question = z.infer<typeof casePart>
type Path = (string | number)[]

const issue = (ctx: z.RefinementCtx, path: Path, message: string) => ctx.addIssue({ code: 'custom', path, message })

const hasDuplicates = (xs: string[]) => new Set(xs.map((x) => x.trim().toLowerCase())).size !== xs.length

function checkQuestion(q: Question, ctx: z.RefinementCtx, path: Path) {
  switch (q.kind) {
    case 'single':
    case 'multi': {
      const correct = q.options.filter((o) => o.correct).length
      const want = q.kind === 'single' ? 1 : q.select
      if (correct !== want) issue(ctx, path, `has ${correct} correct options, expected ${want}`)
      if (q.kind === 'multi' && !q.stem.includes(`(Select ${COUNT_WORDS[want]}.)`))
        issue(ctx, path, `stem must say "(Select ${COUNT_WORDS[want]}.)"`)
      if (hasDuplicates(q.options.map((o) => o.text))) issue(ctx, path, 'has duplicate options')
      break
    }
    case 'yesno':
      if (hasDuplicates(q.statements.map((s) => s.text))) issue(ctx, path, 'has duplicate statements')
      break
    case 'dropdown': {
      const numbers = [...q.template.matchAll(BLANK)].map((m) => Number(m[1]))
      const want = q.blanks.map((_, i) => i + 1)
      if (numbers.join() !== want.join()) issue(ctx, path, `template must contain ${want.map((n) => `{{${n}}}`).join(', ')} once each, in order`)
      q.blanks.forEach((b, i) => {
        if (!b.options.includes(b.answer)) issue(ctx, [...path, 'blanks', i], 'answer must be one of the options')
        if (hasDuplicates(b.options)) issue(ctx, [...path, 'blanks', i], 'has duplicate options')
      })
      break
    }
  }
}

export const itemSchema = z
  .discriminatedUnion('kind', [single, multi, yesno, dropdown, match, order, caseStudy])
  .superRefine((item, ctx) => {
    if (!item.id.startsWith(`${item.groupId}-`)) issue(ctx, ['id'], `id must start with "${item.groupId}-"`)
    if (item.sql && !item.sql.query && !(item.kind === 'dropdown' && item.code))
      issue(ctx, ['sql', 'query'], 'needs a query (only code dropdowns default to their template)')
    if (item.kind === 'dropdown' && item.tsql && !item.code) issue(ctx, ['tsql'], 'only code templates can be T-SQL')
    switch (item.kind) {
      case 'case':
        item.parts.forEach((part, i) => checkQuestion(part, ctx, ['parts', i]))
        break
      case 'order':
        if (hasDuplicates([...item.steps, ...(item.distractors ?? [])])) issue(ctx, ['steps'], 'has duplicate steps')
        break
      case 'match': {
        const values = item.pairs.map((p) => p.value)
        if (hasDuplicates(item.pairs.map((p) => p.target))) issue(ctx, ['pairs'], 'has duplicate targets')
        if (!item.reuseValues && hasDuplicates(values)) issue(ctx, ['pairs'], 'reuses a value without reuseValues')
        if ((item.distractors ?? []).some((d) => values.some((v) => v.trim().toLowerCase() === d.trim().toLowerCase())))
          issue(ctx, ['distractors'], 'a distractor is also a correct value')
        break
      }
      default:
        checkQuestion(item, ctx, [])
    }
  })

export const itemFileSchema = z.array(itemSchema)

export type Item = z.infer<typeof itemSchema>
export type ItemKind = Item['kind']
export type CasePart = Question

/** The core kinds are always shown; these sit behind the extended-kinds toggle. */
export const EXTENDED_KINDS: readonly ItemKind[] = ['match', 'order', 'case']
export const isExtended = (item: Item) => EXTENDED_KINDS.includes(item.kind)

/** Objective ids an item tests (case items: the union of their parts'). */
export const itemObjectives = (item: Item): string[] =>
  item.kind === 'case' ? [...new Set(item.parts.flatMap((p) => p.objectives))] : item.objectives

/** A dropdown template with every blank filled by its answer. */
export const completedTemplate = (q: Extract<CasePart, { kind: 'dropdown' }>) =>
  q.template.replace(BLANK, (_, n: string) => q.blanks[Number(n) - 1]!.answer)

/** One line for lists: yes/no and dropdown stems are boilerplate, so their content stands in. */
export function itemSummary(item: Item): string {
  switch (item.kind) {
    case 'yesno':
      return item.statements.map((s) => s.text).join(' · ')
    case 'dropdown':
      return item.template.replace(BLANK, '___')
    case 'case':
      return item.scenario.map((s) => s.body).join(' ')
    default:
      return item.stem
  }
}

/** Exam questions an item counts as in the mock: one per case part, otherwise one. */
export const scoredCount = (item: Item) => (item.kind === 'case' ? item.parts.length : 1)

/**
 * Points an item is worth. Microsoft gives "one point for each correctly answered
 * component" on most multi-part questions; build lists are all-or-nothing here
 * because Microsoft doesn't say how they are scored (PLAN.md §2).
 */
export function maxPoints(item: Item | Question): number {
  switch (item.kind) {
    case 'single':
    case 'order':
      return 1
    case 'multi':
      return item.select
    case 'yesno':
      return item.statements.length
    case 'dropdown':
      return item.blanks.length
    case 'match':
      return item.pairs.length
    case 'case':
      return item.parts.reduce((n, p) => n + maxPoints(p), 0)
  }
}

/** Sites lessons may cite: Microsoft Learn and Azure, plus PostgreSQL's manual for the playground's dialect. */
const LESSON_LINK = /^https:\/\/(learn\.microsoft\.com|azure\.microsoft\.com|www\.postgresql\.org)\//

export const lessonMetaSchema = z.object({
  groupId: z.string().regex(GROUP_ID),
  /** Date the lesson's Microsoft facts were last checked against Learn. */
  updated: z.iso.date(),
  /** One or two sentences: what the learner must take away. */
  tldr: nonEmpty,
  /** Bullet ids the lesson teaches; a content test requires all of the group's. */
  objectivesCovered: z.array(z.string()).min(1),
  /** Sources for the lesson's facts: the Learn units and docs pages it relies on. */
  links: z.array(z.object({ title: nonEmpty, url: z.url().regex(LESSON_LINK) })).min(1),
})

export type LessonMeta = z.infer<typeof lessonMetaSchema>

/** A print-ready guide (src/content/guides/<slug>.mdx), e.g. the cheat sheet. */
export const guideMetaSchema = z.object({
  slug: z.string().regex(/^[a-z-]+$/),
  title: nonEmpty,
  /** Date the guide's facts were last checked against the study guide and Microsoft pages. */
  updated: z.iso.date(),
  summary: nonEmpty,
  links: z.array(z.object({ title: nonEmpty, url: z.url().regex(LESSON_LINK) })).min(1),
})

export type GuideMeta = z.infer<typeof guideMetaSchema>

/**
 * An optional walkthrough (src/content/walkthroughs/<id>.mdx), done in the
 * learner's own Azure subscription or Fabric account. `steps` are the checklist
 * labels: one per `###` heading under `## Steps` and `## Teardown`, in order.
 * Ticked steps are stored in progress by index, so append steps rather than
 * reorder them.
 */
export const walkthroughMetaSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: nonEmpty,
  /** One sentence on what the learner does and sees. */
  summary: nonEmpty,
  /** Date the portal steps, offers and prices were last checked against Microsoft pages. */
  updated: z.iso.date(),
  /** Objective groups whose lessons link to the walkthrough. */
  groups: z.array(z.string().regex(GROUP_ID)).min(1),
  minutes: z.number().int().positive(),
  /** What the learner needs: an Azure subscription, a Fabric account or trial, Windows for Power BI Desktop. */
  needs: nonEmpty,
  /** Estimated cost in plain words, e.g. "Free with the Azure SQL Database free offer". */
  cost: nonEmpty,
  /** How to keep the cost at the estimate. */
  stayCheap: nonEmpty,
  steps: z.array(nonEmpty).min(2),
  links: z.array(z.object({ title: nonEmpty, url: z.url().regex(LESSON_LINK) })).min(1),
})

export type WalkthroughMeta = z.infer<typeof walkthroughMetaSchema>

// Service drills (src/content/drills/<deckId>.json). Card ids are `<deckId>-NN`
// and are stored in progress, so never renumber or reuse one.

const drillBase = {
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: nonEmpty,
  /** One sentence on what the deck drills. */
  description: nonEmpty,
  /** Objective groups whose lessons link to the deck. */
  groups: z.array(z.string().regex(GROUP_ID)).min(1),
  sourceLinks: z.array(z.url().regex(LESSON_LINK)).optional(),
}

/** "Which service?": a Brightspoke requirement and four catalog services to pick from. */
const whichDeck = z.object({
  ...drillBase,
  kind: z.literal('which'),
  cards: z
    .array(
      z.object({
        id: z.string(),
        prompt: nonEmpty,
        /** Service id of the answer. */
        answer: nonEmpty,
        /** Exactly three service ids that each miss the requirement. */
        distractors: z.array(nonEmpty).length(3),
        /** Why the answer fits, shown after the pick. */
        why: nonEmpty.optional(),
      }),
    )
    .min(8),
})

/** Sorter: put each item into one of 2–4 buckets. */
const sortDeck = z.object({
  ...drillBase,
  kind: z.literal('sort'),
  buckets: z.array(z.object({ id: nonEmpty, label: nonEmpty })).min(2).max(4),
  items: z.array(z.object({ id: z.string(), text: nonEmpty, bucket: nonEmpty, why: nonEmpty })).min(8),
})

export const drillDeckSchema = z.discriminatedUnion('kind', [whichDeck, sortDeck]).superRefine((deck, ctx) => {
  const ids = deck.kind === 'which' ? deck.cards.map((c) => c.id) : deck.items.map((i) => i.id)
  ids.forEach((id, i) => {
    if (id !== `${deck.id}-${String(i + 1).padStart(2, '0')}`)
      ctx.addIssue({ code: 'custom', message: `card ${i + 1} must have id ${deck.id}-${String(i + 1).padStart(2, '0')}, not ${id}` })
  })
  if (deck.kind === 'which')
    for (const c of deck.cards)
      if (new Set([c.answer, ...c.distractors]).size !== 4) ctx.addIssue({ code: 'custom', message: `${c.id}: the four services must differ` })
  if (deck.kind === 'sort') {
    const buckets = new Set(deck.buckets.map((b) => b.id))
    for (const i of deck.items) if (!buckets.has(i.bucket)) ctx.addIssue({ code: 'custom', message: `${i.id}: unknown bucket ${i.bucket}` })
  }
})

export type DrillDeck = z.infer<typeof drillDeckSchema>
export type WhichDeck = Extract<DrillDeck, { kind: 'which' }>
export type SortDeck = Extract<DrillDeck, { kind: 'sort' }>

// Built-in flashcards (src/content/flashcards/<groupId>.json). Card ids are
// `<groupId>-cNN` in file order and are stored in progress, so append, never
// renumber. Service cards are generated from the catalog, not written here.
export const cardSchema = z
  .object({
    id: z.string().regex(/^[1-4]\.[1-4]-c\d{2}$/),
    /** The bullet the card covers. */
    objectiveId: z.string().regex(/^[1-4]\.[1-4]\.\d+$/),
    front: nonEmpty,
    back: nonEmpty,
  })
  .superRefine((card, ctx) => {
    if (!card.objectiveId.startsWith(`${card.id.split('-')[0]}.`))
      ctx.addIssue({ code: 'custom', message: 'objectiveId must belong to the group in the id', path: ['objectiveId'] })
  })

export const cardFileSchema = z.array(cardSchema)

export type Card = z.infer<typeof cardSchema>

// SQL exercises (src/content/exercises/<groupId>.json). Ids are
// `<groupId>-eN` in file order and are stored in progress, so append, never
// renumber. Grading runs the learner's SQL and the solution on fresh copies of
// the seed database and compares results, so no expected rows are written here.
export const exerciseSchema = z
  .object({
    id: z.string().regex(/^[1-4]\.[1-4]-e\d+$/),
    groupId: z.string().regex(GROUP_ID),
    /** Bullet ids the exercise practises. */
    objectives: z.array(z.string().regex(/^[1-4]\.[1-4]\.\d+$/)).min(1),
    title: nonEmpty,
    /** The task. Paragraphs are separated by blank lines; `backticks` mark code, and every column the result must have. */
    prompt: nonEmpty,
    /** SQL the editor starts with. It must not already pass. */
    starter: z.string(),
    /** A model solution; a content test checks that it passes. */
    solution: nonEmpty,
    /** Revealed one at a time, from a gentle nudge to nearly the answer. */
    hints: z.array(nonEmpty).min(1).max(3),
    /**
     * What is compared. `query`: the last result set of the learner's SQL and of the solution (column names and rows,
     * in order when `ordered`). `change`: after the learner's SQL and after the solution, the result of `query`, so
     * CREATE, INSERT, UPDATE and DELETE tasks are graded by what they leave behind.
     */
    check: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('query'), ordered: z.boolean() }),
      z.object({ kind: z.literal('change'), query: nonEmpty, ordered: z.boolean() }),
    ]),
  })
  .superRefine((ex, ctx) => {
    if (!ex.id.startsWith(`${ex.groupId}-`)) ctx.addIssue({ code: 'custom', message: 'id must start with groupId', path: ['id'] })
    for (const [i, o] of ex.objectives.entries())
      if (!o.startsWith(`${ex.groupId}.`)) ctx.addIssue({ code: 'custom', message: `bullet ${o} is not under ${ex.groupId}`, path: ['objectives', i] })
  })

export const exerciseFileSchema = z.array(exerciseSchema)

export type Exercise = z.infer<typeof exerciseSchema>

// Concept simulators (src/content/sims/<simId>.json). The interaction is a
// component in src/sims/<simId>/; its copy and parameters stay here.
export const simSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: nonEmpty,
  /** One sentence for the simulator list. */
  description: nonEmpty,
  /** What to try first, shown above the simulator. */
  intro: nonEmpty,
  /** Bullet ids the simulator teaches; lessons of their groups link to it. */
  objectives: z.array(z.string().regex(/^[1-4]\.[1-4]\.\d+$/)).min(1),
  /** Exam-relevant points, shown below the simulator. */
  takeaways: z.array(nonEmpty).min(2),
  /** 2–3 single or multi bank items for "Now you try"; each tests one of the objectives. */
  tryItems: z.array(z.string()).min(2).max(3),
  /** Sources for any Azure fact the simulator states. */
  links: z.array(z.object({ title: nonEmpty, url: z.url().regex(LESSON_LINK) })).optional(),
  /** Simulator-specific copy and parameters, validated by the registry's schema. */
  params: z.unknown(),
})

export type Sim = z.infer<typeof simSchema>
