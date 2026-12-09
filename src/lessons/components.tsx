import type { MDXComponents } from 'mdx/types'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import { SERVICE_BY_ID } from '../content/services'
import { useCatalog } from '../i18n/catalog'
import { SqlCell } from '../sql/SqlCell'

/** Catalog cards for the products a lesson covers: name, one-liner, status note and link. */
export function Services({ ids }: { ids: string[] }) {
  const cat = useCatalog()
  return (
    <ul className="not-prose my-4 grid gap-3 sm:grid-cols-2">
      {ids.map((id) => {
        const found = SERVICE_BY_ID.get(id)
        if (!found) throw new Error(`Unknown service id "${id}"`)
        const s = cat.service(found)
        return (
          <li key={id} className="rounded-lg border border-slate-200 bg-white p-3">
            <a href={s.url} target="_blank" rel="noreferrer" className="font-semibold text-brand-dark hover:underline">
              {s.name}
            </a>
            <p className="mt-1 text-sm text-slate-600">{s.oneLiner}</p>
            {s.status && <p className="mt-1 text-xs text-slate-500">{s.status.text}</p>}
          </li>
        )
      })}
    </ul>
  )
}

/** A highlighted box for an exam trap or a key takeaway. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="note" className="not-prose my-4 rounded-lg border-l-4 border-accent bg-white p-4">
      <p className="font-semibold">{title}</p>
      <div className="mt-1 space-y-2 text-slate-700">{children}</div>
    </div>
  )
}

/** Links starting with / go through the router (so the Pages base path applies); others open in a new tab. */
function A({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/')) return <Link to={href} {...props} />
  return <a href={href} target="_blank" rel="noreferrer" {...props} />
}

// Code blocks and tables scroll sideways on phones, so they take keyboard focus (WCAG: scrollable regions must be reachable).
// Code is SQL or product syntax, so page translation must leave it alone.
const Pre = (props: ComponentProps<'pre'>) => <pre tabIndex={0} translate="no" {...props} />
const Code = (props: ComponentProps<'code'>) => <code translate="no" {...props} />
const Table = (props: ComponentProps<'table'>) => <table tabIndex={0} {...props} />

export const lessonComponents: MDXComponents = { Services, Callout, SqlCell, a: A, pre: Pre, code: Code, table: Table }
