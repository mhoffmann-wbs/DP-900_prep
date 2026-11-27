// Fetches every URL the app cites (blueprint sources, DP-900T00 modules, the
// service catalog, and links in content files) and reports the broken ones.
// Needs network; not part of npm test. Run: npm run content:links
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { LEARN_MODULES, SOURCES } from '../src/content/blueprint.ts'
import { SERVICES } from '../src/content/services.ts'

const root = join(import.meta.dirname, '../src/content')
const urls = new Set<string>(Object.values(SOURCES).filter((v) => v.startsWith('https://')))
for (const m of LEARN_MODULES) urls.add(m.url)
for (const s of SERVICES) urls.add(s.url)

// Every https URL in content files (questions, lessons, guides, walkthroughs).
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))
for (const file of walk(root).filter((f) => /\.(json|mdx)$/.test(f)))
  for (const [url] of readFileSync(file, 'utf8').matchAll(/https:\/\/[^\s"'<>)\]]+/g)) urls.add(url.replace(/[.,;:]$/, ''))

// Microsoft Learn serves some missing pages with HTTP 200 and a not-found title.
const NOT_FOUND_TITLE = /page not found|404|<title>\s*Microsoft Learn\s*<\/title>/i

async function check(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (link check)' } })
    if (!res.ok) return `HTTP ${res.status}`
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(await res.text())?.[0] ?? ''
    return NOT_FOUND_TITLE.test(title) ? `looks like a not-found page: ${title.trim()}` : null
  } catch (e) {
    return (e as Error).message
  }
}

const list = [...urls].sort()
const results = await Promise.all(list.map(async (url) => [url, await check(url)] as const))
const broken = results.filter(([, problem]) => problem)
for (const [url, problem] of broken) console.log(`✗ ${url}\n    ${problem}`)
console.log(`${list.length - broken.length} / ${list.length} links OK`)
process.exit(broken.length ? 1 : 0)
