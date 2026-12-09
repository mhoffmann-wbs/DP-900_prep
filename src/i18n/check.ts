// Checks the German translation against its English source. Used by i18n.test.ts and
// `npm run i18n:check`, which runs in plain Node, so imports carry .ts extensions.
//
// Layout: every German overlay file sits in a `de/` folder next to its English file,
// with the same name (questions/de/2.1.json overlays questions/2.1.json). Lessons and
// other MDX are whole-file translations (lessons/de/2.1.mdx).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { CATALOG_FILES } from './catalog-items.ts'
import { missingPhrases } from './phrases.ts'
import { applyOverlay, overlayProblems, textLeaves, type Overlay } from './overlay.ts'

export interface GlossaryTerm {
  id: string
  en: string
  de: string
  avoid: string[]
  status: string
}

export interface AreaCoverage {
  area: string
  total: number
  translated: number
  stale: number
}

export interface CheckReport {
  /** Must be fixed: npm test fails on these. */
  errors: string[]
  /** Worth a look: stale overlays, text left in English. */
  warnings: string[]
  coverage: AreaCoverage[]
}

/** Overlaid content areas under src/content. Each English file is an array of items or one object with an id. */
const AREAS = ['questions', 'flashcards', 'drills', 'exercises', 'sims']
const MDX_AREAS = ['lessons', 'guides', 'walkthroughs']

const isLetter = /\p{L}/u
/** Whether `term` occurs in `text` as a whole word (umlauts count as letters). */
export function containsTerm(text: string, term: string): boolean {
  let from = 0
  for (;;) {
    const at = text.indexOf(term, from)
    if (at < 0) return false
    const before = text[at - 1] ?? ' '
    const after = text[at + term.length] ?? ' '
    if (!isLetter.test(before) && !isLetter.test(after)) return true
    from = at + 1
  }
}

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'))
const asList = <T>(value: T | T[]): T[] => (Array.isArray(value) ? value : [value])

/** `code` spans in a text, sorted: SQL and identifiers in backticks stay exactly as in English. */
export const codeSpans = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!).sort()

/** Text that probably wasn't translated: identical to English and more than a few words. */
const looksUntranslated = (en: string, de: string) => en === de && en.trim().split(/\s+/).length > 3

/** Overlay checks bound to a glossary; problems collect in `errors` and `warnings`. */
export function overlayChecker(glossary: GlossaryTerm[]) {
  const errors: string[] = []
  const warnings: string[] = []
  const unsettled = new Set(glossary.filter((g) => g.status === 'proposed' || g.status === 'disputed').map((g) => g.de))
  const banned = glossary.flatMap((g) => g.avoid.map((word) => ({ word, entry: g })))
  /** Terms the glossary keeps in English: identical text is right for them, not a miss. */
  const keptEnglish = new Set(glossary.filter((g) => g.de === g.en).map((g) => g.de))

  /** Glossary rules that apply to any German text. */
  const lintText = (where: string, text: string) => {
    for (const { word, entry } of banned) {
      if (containsTerm(text, word)) errors.push(`${where}: "${word}" is banned by the glossary (use "${entry.de}", entry ${entry.id})`)
    }
    for (const term of unsettled) {
      if (containsTerm(text, term)) errors.push(`${where}: "${term}" is not settled in the glossary yet`)
    }
  }

  /** Checks one overlay against its English item; true when it is clean and current. */
  const checkOverlay = (at: string, base: { id: string } | undefined, overlay: Overlay): 'translated' | 'stale' | 'bad' => {
    if (!base) {
      errors.push(`${at}: no English item with this id`)
      return 'bad'
    }
    const problems = overlayProblems(base, overlay)
    if (problems.length) {
      errors.push(...problems.map((p) => `${at}: ${p}`))
      return 'bad'
    }
    const result = applyOverlay(base, overlay)
    if (result.status === 'stale') {
      warnings.push(`${at}: the English text changed since translation (stale)`)
      return 'stale'
    }
    const en = new Map(textLeaves(base))
    for (const [path, text] of textLeaves(result.value)) {
      lintText(`${at} ${path}`, text)
      for (const phrase of missingPhrases(en.get(path) ?? '', text)) errors.push(`${at} ${path}: must contain "${phrase}"`)
      const slots = (t: string) => (t.match(/\{\{\d\}\}/g) ?? []).join('')
      if (slots(en.get(path) ?? '') !== slots(text)) errors.push(`${at} ${path}: blanks must stay {{1}}, {{2}} … in the English order`)
      const enCode = codeSpans(en.get(path) ?? '')
      const deCode = codeSpans(text)
      if (enCode.join('\u0000') !== deCode.join('\u0000')) {
        errors.push(`${at} ${path}: code spans differ from English (English: ${enCode.map((c) => `\`${c}\``).join(' ') || 'none'})`)
      }
      if (!keptEnglish.has(text) && looksUntranslated(en.get(path) ?? '', text)) warnings.push(`${at} ${path}: still in English`)
    }
    return 'translated'
  }


  return { errors, warnings, lintText, checkOverlay }
}

export function checkTranslation(contentDir: string): CheckReport {
  const coverage: AreaCoverage[] = []
  const glossary = readJson(join(contentDir, 'i18n/de/glossary.json')) as GlossaryTerm[]
  const { errors, warnings, lintText, checkOverlay } = overlayChecker(glossary)

  // Blueprint and service catalog: TypeScript in English, projected onto overlay items (catalog-items.ts).
  for (const [file, items] of Object.entries(CATALOG_FILES)) {
    const english = new Map(items.map((item) => [item.id, item]))
    const path = join(contentDir, file)
    const overlays = existsSync(path) ? (readJson(path) as Overlay[]) : []
    const counts = { translated: 0, stale: 0, bad: 0 }
    for (const overlay of overlays) counts[checkOverlay(`${file} ${overlay.id}`, english.get(overlay.id), overlay)]++
    coverage.push({ area: file.replace(/^i18n\/de\/|\.json$/g, ''), total: items.length, translated: counts.translated, stale: counts.stale })
  }

  for (const area of AREAS) {
    const dir = join(contentDir, area)
    if (!existsSync(dir)) continue
    const englishFiles = readdirSync(dir).filter((f) => f.endsWith('.json'))
    const english = new Map<string, { id: string }>()
    for (const f of englishFiles) for (const item of asList(readJson(join(dir, f)) as { id: string })) english.set(item.id, item)
    let translated = 0
    let stale = 0
    const deDir = join(dir, 'de')
    if (existsSync(deDir)) {
      for (const f of readdirSync(deDir).filter((name) => name.endsWith('.json'))) {
        const where = relative(contentDir, join(deDir, f))
        if (!englishFiles.includes(f)) {
          errors.push(`${where}: no English file ${area}/${f}`)
          continue
        }
        for (const overlay of asList(readJson(join(deDir, f)) as Overlay)) {
          const status = checkOverlay(`${where} ${overlay.id}`, english.get(overlay.id), overlay)
          if (status === 'translated') translated++
          if (status === 'stale') stale++
        }
      }
    }
    coverage.push({ area, total: english.size, translated, stale })
  }

  for (const area of MDX_AREAS) {
    const dir = join(contentDir, area)
    if (!existsSync(dir)) continue
    const englishFiles = readdirSync(dir).filter((f) => f.endsWith('.mdx'))
    let translated = 0
    const deDir = join(dir, 'de')
    if (existsSync(deDir) && statSync(deDir).isDirectory()) {
      for (const f of readdirSync(deDir).filter((name) => name.endsWith('.mdx'))) {
        const where = relative(contentDir, join(deDir, f))
        if (!englishFiles.includes(f)) {
          errors.push(`${where}: no English file ${area}/${f}`)
          continue
        }
        const en = readFileSync(join(dir, f), 'utf8')
        const de = readFileSync(join(deDir, f), 'utf8')
        errors.push(...mdxProblems(en, de).map((p) => `${where}: ${p}`))
        lintText(where, mdxProse(de))
        translated++
      }
    }
    coverage.push({ area, total: englishFiles.length, translated, stale: 0 })
  }

  return { errors, warnings, coverage }
}

/** `<SqlCell …/>` elements, whatever the order of their props. */
const SQL_CELL = /<SqlCell\b((?:\s+\w+="[^"]*")*)\s+sql=\{`([\s\S]*?)`\}/g

/** SQL cells, in order, with their `error` prop: a German lesson may translate comments, never the SQL or the expected error. */
function sqlCells(mdx: string): string[] {
  return [...mdx.matchAll(SQL_CELL)].map((m) => {
    const sql = (m[2] ?? '').replace(/--.*$/gm, '').replace(/\s+/g, ' ').trim()
    const error = /\berror="([^"]*)"/.exec(m[1] ?? '')?.[1]
    return error === undefined ? sql : `${sql} [error: ${error}]`
  })
}

/** The prose of an MDX file: SQL cells (code and the Postgres error text they expect) are left out. */
const mdxProse = (mdx: string) => mdx.replace(SQL_CELL, '')

/** Structure a whole-file translation must keep: the number of sections and subsections, and the SQL. */
export function mdxProblems(en: string, de: string): string[] {
  const problems: string[] = []
  const count = (text: string, re: RegExp) => (text.match(re) ?? []).length
  for (const [label, re] of [
    ['## sections', /^## /gm],
    ['### subsections', /^### /gm],
    ['<Callout> boxes', /<Callout\b/g],
    ['<Services> lists', /<Services\b/g],
  ] as const) {
    if (count(en, re) !== count(de, re)) problems.push(`${label}: ${count(de, re)} in German, ${count(en, re)} in English`)
  }
  const enSql = sqlCells(en)
  const deSql = sqlCells(de)
  if (enSql.length !== deSql.length) problems.push(`SQL cells: ${deSql.length} in German, ${enSql.length} in English`)
  else enSql.forEach((sql, i) => sql !== deSql[i] && problems.push(`SQL cell ${i + 1} differs from English`))
  return problems
}
