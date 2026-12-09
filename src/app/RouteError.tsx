import { Link, isRouteErrorResponse, useRouteError } from 'react-router'

export type ErrorCause = 'page-modified' | 'stale-build' | 'other'

/** Error-like, including a DOMException, which isn't an Error in every environment. */
function isNamedError(error: unknown): error is { name: string; message: string } {
  return typeof error === 'object' && error !== null && typeof (error as Error).name === 'string' && typeof (error as Error).message === 'string'
}

/**
 * Sorts a crash into a cause the learner can act on. Browser messages are
 * localized, so only stable parts (error names, DOM method names) are matched.
 */
export function classifyError(error: unknown, root: Element | null = document.documentElement): ErrorCause {
  // Page translation (or an extension) replaced text nodes React manages, so
  // React's next insert or remove targets a node that is no longer there.
  // Google Translate also marks <html> with a translated-ltr/rtl class.
  if (root && /\btranslated-(ltr|rtl)\b/.test(root.className)) return 'page-modified'
  if (isNamedError(error)) {
    if (error.name === 'NotFoundError' && /insertBefore|removeChild/.test(error.message)) return 'page-modified'
    // A lazy page chunk from an older deploy that Pages no longer serves.
    if (/dynamically imported module|module script failed|Loading chunk/i.test(error.message)) return 'stale-build'
  }
  return 'other'
}

/** Replaces the whole shell when a route throws, so it must not rely on Layout. */
export function RouteError() {
  const error = useRouteError()
  const cause = classifyError(error)
  const detail = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : isNamedError(error)
      ? `${error.name}: ${error.message}`
      : String(error)

  return (
    <div className="flex min-h-screen flex-col bg-page text-slate-900">
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <h1 className="text-2xl font-semibold">Something went wrong</h1>
        {cause === 'page-modified' ? (
          <div className="mt-4 space-y-3">
            <p>The page was changed by your browser, most likely by automatic page translation or an extension, and the app could not continue.</p>
            <p>Turn off translation for this site (in Chrome: the Translate icon in the address bar, then "Never translate this site"), or pause the extension, and reload.</p>
          </div>
        ) : cause === 'stale-build' ? (
          <p className="mt-4">A new version of the app was published while this page was open. Reload to get it.</p>
        ) : (
          <p className="mt-4">An unexpected error stopped this page. Reloading usually helps. Your progress is saved in this browser and is not lost.</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="rounded bg-brand px-4 py-2 font-medium text-chalk">
            Reload page
          </button>
          <Link to="/" reloadDocument className="rounded border border-slate-300 px-4 py-2 font-medium">
            Go to the home page
          </Link>
        </div>
        <details className="mt-8 text-sm text-slate-600">
          <summary className="cursor-pointer">Technical details</summary>
          <pre tabIndex={0} className="mt-2 overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-3">{detail}</pre>
        </details>
      </main>
    </div>
  )
}
