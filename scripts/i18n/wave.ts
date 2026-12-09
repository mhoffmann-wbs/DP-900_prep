// Prepares a translation wave and its review, for the process in the translate-prep-app-de skill.
//
//   node scripts/i18n/wave.ts prepare <wave> <area>/<file>.json[:parts] ...
//     Splits each English content file into `parts` batches (by size) and writes, per batch,
//     <batch>.english.json, <batch>.template.json (overlay skeleton with srcHash) and
//     <batch>.glossary.json (the glossary entries the batch uses) to translation/de/work/<wave>/.
//     Batch names are <area>-<file>[-a|-b…]; translators write out/<batch>.json.
//   node scripts/i18n/wave.ts lesson <wave> <area>/<file>.mdx
//     Writes the glossary subset for a whole-file (MDX) translation.
//   node scripts/i18n/wave.ts review <wave> <area>/<file>.json ...
//     After merging into src/content/<area>/de/<file>.json: writes review-<batch>.json files with
//     each English item next to the German one, split like the batches.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { applyOverlay, overlayTemplate, type Overlay } from '../../src/i18n/overlay.ts'

const ROOT = join(import.meta.dirname, '../..')
const CONTENT = join(ROOT, 'src/content')
type Item = { id: string; [k: string]: unknown }
type Term = { en: string; de: string; rule: string; article: string | null; avoid: string[]; note: string | null; status: string; kind: string }

const read = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'))
const write = (path: string, data: unknown) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n')
const glossary = (read(join(CONTENT, 'i18n/de/glossary.json')) as Term[]).filter((g) => g.status === 'verified' || g.status === 'decided')
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Glossary entries whose English (whole, without brackets, or the bracketed part) occurs in `text`. */
function terms(text: string) {
  const lower = text.toLowerCase()
  return glossary
    .filter((g) => {
      const keys = [g.en, g.en.replace(/\s*\(.*?\)\s*/g, ' ').trim(), ...(g.en.match(/\(([^)]+)\)/)?.slice(1) ?? [])]
      return keys.some((k) => k.length > 2 && new RegExp(`\\b${escape(k.toLowerCase())}`).test(lower))
    })
    .map(({ en, de, rule, article, avoid, note, kind }) => ({ en, de, rule, article, avoid, note, kind }))
}

/** `items` split into `parts` runs of about equal JSON size, in file order. */
function split(items: Item[], parts: number): Item[][] {
  const sizes = items.map((i) => JSON.stringify(i).length)
  const total = sizes.reduce((a, b) => a + b, 0)
  const out: Item[][] = Array.from({ length: parts }, () => [])
  let acc = 0
  items.forEach((item, i) => {
    out[Math.min(parts - 1, Math.floor((acc / total) * parts))]!.push(item)
    acc += sizes[i]!
  })
  return out.filter((b) => b.length)
}

function batches(spec: string): { name: string; items: Item[]; file: string }[] {
  const [file, n] = spec.split(':') as [string, string?]
  const items = [read(join(CONTENT, file))].flat() as Item[]
  const stem = `${file.split('/')[0]}-${basename(file, '.json')}`
  const runs = split(items, Number(n ?? 1))
  return runs.map((run, i) => ({ name: runs.length > 1 ? `${stem}-${'abcdefgh'[i]}` : stem, items: run, file }))
}

const [mode, wave, ...specs] = process.argv.slice(2)
if (!mode || !wave || !specs.length) {
  console.error('usage: node scripts/i18n/wave.ts prepare|lesson|review <wave> <area>/<file>[:parts] ...')
  process.exit(2)
}
const dir = join(ROOT, 'translation/de/work', wave)
mkdirSync(join(dir, 'out'), { recursive: true })

for (const spec of specs) {
  if (mode === 'lesson') {
    const name = spec.replace(/\//g, '-').replace(/\.mdx$/, '')
    write(join(dir, `${name}.glossary.json`), terms(readFileSync(join(CONTENT, spec), 'utf8')))
    console.log(`${name}: glossary subset written`)
    continue
  }
  for (const { name, items, file } of batches(spec)) {
    if (mode === 'prepare') {
      write(join(dir, `${name}.english.json`), items)
      write(join(dir, `${name}.template.json`), items.map(overlayTemplate))
      write(join(dir, `${name}.glossary.json`), terms(JSON.stringify(items)))
      console.log(`${name}: ${items.length} items, ${items[0]!.id} … ${items.at(-1)!.id}`)
    } else if (mode === 'review') {
      const deFile = join(CONTENT, file.replace(/\/([^/]+)$/, '/de/$1'))
      const overlays = new Map(([read(deFile)].flat() as Overlay[]).map((o) => [o.id, o]))
      write(
        join(dir, `review-${name}.json`),
        items.map((en) => ({ english: en, german: applyOverlay(en, overlays.get(en.id)).value })),
      )
      console.log(`review-${name}: ${items.length} items`)
    }
  }
}
if (mode === 'prepare') console.log(`Briefs: translation/de/briefs/translator.md; existing waves: ${readdirSync(join(ROOT, 'translation/de/work')).join(', ')}`)
