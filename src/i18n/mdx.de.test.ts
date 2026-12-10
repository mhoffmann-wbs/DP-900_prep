// German lessons, guides and walkthroughs are whole-file translations. Their `meta`
// may translate text, but everything the app keys on must match the English file:
// ids, objectives, link targets, minutes, and the walkthrough steps (ticked steps
// are stored by index). i18n:check covers the body (sections, callouts, SQL).
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GUIDES, GUIDES_DE } from '../content/guides'
import { LESSONS, LESSONS_DE, REQUIRED_SECTIONS_DE } from '../content/lessons'
import { WALKTHROUGH_BY_ID, WALKTHROUGHS_DE } from '../content/walkthroughs'

/** A link target, with the German Learn locale treated as the English page. */
/** German pages link the de-de version of the same Microsoft page (Learn and azure.microsoft.com). */
const target = (url: string) => url.replace(/\/\/(learn|azure)\.microsoft\.com\/de-de\//, '//$1.microsoft.com/en-us/')
const targets = (links: { url: string }[]) => links.map((l) => target(l.url))

/** `###` headings of the `n`th `## ` section (0-based), whatever its German title. */
function subHeadingsOfSection(source: string, n: number): string[] {
  const sections = source.split(/\n## /).slice(1)
  const body = (sections[n] ?? '').split('\n').slice(1).join('\n')
  return [...body.matchAll(/^### (.+)$/gm)].map((m) => m[1]!.trim())
}

const deDir = (area: string) => join(import.meta.dirname, '../content', area, 'de')
const deSource = (area: string, file: string) => readFileSync(join(deDir(area), file), 'utf8')
const deFiles = (area: string) => {
  try {
    return readdirSync(deDir(area)).filter((f) => f.endsWith('.mdx'))
  } catch {
    return []
  }
}

describe('German lessons', () => {
  it.each([...LESSONS_DE])('%s matches the English meta', (groupId, de) => {
    const en = LESSONS.get(groupId)
    expect(en, `no English lesson ${groupId}`).toBeDefined()
    expect(de.meta.objectivesCovered).toEqual(en!.meta.objectivesCovered)
    expect(targets(de.meta.links)).toEqual(targets(en!.meta.links))
    const source = deSource('lessons', `${groupId}.mdx`)
    const positions = REQUIRED_SECTIONS_DE.map((heading) => source.indexOf(`\n${heading}\n`))
    expect(REQUIRED_SECTIONS_DE.filter((_, i) => positions[i]! < 0), 'missing sections').toEqual([])
    expect(positions, 'sections out of order').toEqual([...positions].sort((a, b) => a - b))
  })

  it('has one German file per loaded lesson', () => expect(deFiles('lessons').length).toBe(LESSONS_DE.size))
})

describe('German guides', () => {
  it.each([...GUIDES_DE])('%s matches the English meta', (slug, de) => {
    const en = GUIDES.get(slug)
    expect(en, `no English guide ${slug}`).toBeDefined()
    expect(targets(de.meta.links)).toEqual(targets(en!.meta.links))
  })

  it('has one German file per loaded guide', () => expect(deFiles('guides').length).toBe(GUIDES_DE.size))
})

describe('German walkthroughs', () => {
  it.each([...WALKTHROUGHS_DE])('%s matches the English meta and its own step headings', (id, de) => {
    const en = WALKTHROUGH_BY_ID.get(id)
    expect(en, `no English walkthrough ${id}`).toBeDefined()
    expect(de.meta.groups).toEqual(en!.meta.groups)
    expect(de.meta.minutes).toBe(en!.meta.minutes)
    expect(targets(de.meta.links)).toEqual(targets(en!.meta.links))
    // Ticked steps are stored by index, so the German checklist has the same length and order.
    expect(de.meta.steps.length).toBe(en!.meta.steps.length)
    // Sections in order: Before you start, Steps, What this shows, Teardown.
    const source = deSource('walkthroughs', `${id}.mdx`)
    expect(de.meta.steps).toEqual([...subHeadingsOfSection(source, 1), ...subHeadingsOfSection(source, 3)])
  })

  it('has one German file per loaded walkthrough', () => expect(deFiles('walkthroughs').length).toBe(WALKTHROUGHS_DE.size))
})

it('reads step headings by section position', () => {
  const mdx = '---\n## Vorher\n### nicht\n## Schritte\n### Eins\n### Zwei\n## Prüfung\n## Aufräumen\n### Löschen\n'
  expect(subHeadingsOfSection(mdx, 1)).toEqual(['Eins', 'Zwei'])
  expect(subHeadingsOfSection(mdx, 3)).toEqual(['Löschen'])
})
