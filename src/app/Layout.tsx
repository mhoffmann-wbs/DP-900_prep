import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useLang, useLangSync, useT, type Lang } from '../i18n/lang'
import type { UiKey } from '../i18n/ui'
import { setDeNoticeDismissed, setLang, useProgress } from '../progress/store'

/** `onlyIn` shows a link in one language only (the German glossary). */
type NavEntry = { to: string; label: UiKey; end?: boolean; onlyIn?: Lang }

/** The main nav groups pages by what the learner does; Progress stands on its own. Add pages to a group as they exist. */
const NAV_GROUPS: { id: string; label: UiKey; links: NavEntry[] }[] = [
  {
    id: 'learn',
    label: 'nav.learn',
    links: [
      { to: '/learn', label: 'nav.lessons' },
      { to: '/guides/cheat-sheet', label: 'nav.cheatSheet' },
      { to: '/guides/exam-day', label: 'nav.examDay' },
      { to: '/glossary', label: 'nav.glossary', onlyIn: 'de' },
    ],
  },
  {
    id: 'quiz',
    label: 'nav.quiz',
    links: [
      { to: '/practice', label: 'nav.practice' },
      { to: '/questions', label: 'nav.questions' },
      { to: '/flashcards', label: 'nav.flashcards' },
      { to: '/mock', label: 'nav.mock' },
    ],
  },
  {
    id: 'explore',
    label: 'nav.explore',
    links: [
      { to: '/explore', label: 'nav.overview', end: true },
      { to: '/explore/sql', label: 'nav.sqlPlayground' },
      { to: '/exercises', label: 'nav.sqlExercises' },
      { to: '/explore/sims', label: 'nav.sims' },
      { to: '/explore/drills', label: 'nav.drills' },
      { to: '/explore/walkthroughs', label: 'nav.walkthroughs' },
    ],
  },
]

const LANGS: { id: Lang; label: UiKey }[] = [
  { id: 'en', label: 'lang.en' },
  { id: 'de', label: 'lang.de' },
]

/** A globe, drawn as lines so it takes the header's text colour. */
function GlobeIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="size-4">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </svg>
  )
}

/** EN | DE pill at the top right of the header. The choice is stored with the learner's progress. */
function LanguageSwitch() {
  const lang = useLang()
  const t = useT()
  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      translate="no"
      className="flex items-center gap-1 rounded-full bg-chalk/10 p-1 text-xs ring-1 ring-chalk/25"
    >
      <span className="pl-1.5 pr-0.5 text-chalk/70" title={t('lang.label')}>
        <GlobeIcon />
      </span>
      {LANGS.map(({ id, label }) => {
        const active = lang === id
        return (
          <button
            key={id}
            type="button"
            lang={id}
            aria-pressed={active}
            aria-label={t(label)}
            title={t(label)}
            onClick={() => setLang(id)}
            className={`rounded-full px-2.5 py-1 font-bold uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
              active ? 'bg-accent text-ink shadow-sm' : 'text-chalk/75 hover:bg-chalk/15 hover:text-chalk'
            }`}
          >
            {id}
          </button>
        )
      })}
    </div>
  )
}

/** The note shown in German until the learner closes it; the footer link brings it back. */
function DeNotice() {
  const t = useT()
  const { lang, deNoticeDismissed } = useProgress()
  if (lang !== 'de' || deNoticeDismissed) return null
  return (
    <div role="note" aria-label={t('footer.deNotice')} className="border-b border-accent bg-accent/20 print:hidden">
      <div className="mx-auto flex max-w-5xl flex-wrap items-start gap-3 px-4 py-3 text-sm text-slate-900">
        <p className="min-w-0 flex-1">
          <strong>{t('deNotice.title')}</strong> {t('deNotice.body')} {t('deNotice.glossaryLead')}{' '}
          <Link to="/glossary" className="font-semibold underline">
            {t('deNotice.glossaryLink')}
          </Link>{' '}
          {t('deNotice.glossaryTail')}
        </p>
        <button type="button" onClick={() => setDeNoticeDismissed(true)} className="shrink-0 rounded bg-brand px-3 py-1 font-semibold text-chalk">
          {t('deNotice.dismiss')}
        </button>
      </div>
    </div>
  )
}

export function NotFound() {
  const t = useT()
  return <h1 className="text-2xl font-semibold">{t('notFound')}</h1>
}

const isUnder = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`)

/**
 * Browser page translation swaps the text nodes React manages for its own, and
 * React then crashes when it updates them. Only pages whose text stays put once
 * rendered may be translated; every other page, including new ones, is marked
 * translate="no". Dynamic bits inside these pages carry their own translate="no".
 */
export function isTranslatable(pathname: string) {
  return pathname === '/' || pathname === '/explore' || ['/learn', '/guides', '/explore/walkthroughs'].some((to) => isUnder(pathname, to))
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block py-1 ${isActive ? 'font-semibold underline underline-offset-4' : 'text-chalk/80 hover:text-chalk'}`

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  // The desktop dropdown that is open, if any (phones show every group in the menu).
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const navRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const lang = useLang()
  const t = useT()
  useLangSync()

  const closeAll = () => {
    setMenuOpen(false)
    setOpenGroup(null)
  }

  // A click outside the nav or Escape closes the dropdown; Escape returns focus to its button.
  useEffect(() => {
    if (!openGroup) return
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenGroup(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      document.getElementById(`nav-${openGroup}-button`)?.focus()
      setOpenGroup(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [openGroup])

  return (
    <div className="flex min-h-screen flex-col bg-page text-slate-900">
      <header className="bg-header text-chalk print:hidden">
        <nav ref={navRef} aria-label={t('nav.main')} className="mx-auto max-w-5xl px-4 py-3 sm:flex sm:items-center sm:gap-x-8 sm:text-sm">
          <div className="flex items-center justify-between">
            <Link to="/" onClick={closeAll} className="text-lg font-bold tracking-tight">
              DP-900 <span className="text-accent">Prep</span>
            </Link>
            {/* Phones get the language switch and a menu button instead of rows of links. */}
            <div className="flex items-center gap-3 sm:hidden">
              <LanguageSwitch />
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="main-links"
                onClick={() => setMenuOpen((open) => !open)}
                className="rounded border border-chalk/40 px-3 py-1 text-sm"
              >
                {menuOpen ? t('nav.close') : t('nav.menu')}
              </button>
            </div>
          </div>
          <ul
            id="main-links"
            className={`${menuOpen ? 'mt-3 grid grid-cols-2 gap-x-4 gap-y-4' : 'hidden'} sm:mt-0 sm:flex sm:items-center sm:gap-x-6`}
          >
            {NAV_GROUPS.map((navGroup) => {
              const group = { ...navGroup, links: navGroup.links.filter((l) => !l.onlyIn || l.onlyIn === lang) }
              const open = openGroup === group.id
              const active = group.links.some((l) => (l.end ? pathname === l.to : isUnder(pathname, l.to)))
              return (
                <li key={group.id} className="sm:relative">
                  <span className="text-xs font-semibold uppercase tracking-wide text-chalk/60 sm:hidden">{t(group.label)}</span>
                  <button
                    type="button"
                    id={`nav-${group.id}-button`}
                    aria-expanded={open}
                    aria-controls={`nav-${group.id}`}
                    onClick={() => setOpenGroup(open ? null : group.id)}
                    className={`hidden items-center gap-1 sm:inline-flex ${active ? 'font-semibold' : 'text-chalk/80 hover:text-chalk'}`}
                  >
                    {t(group.label)}
                    <span aria-hidden="true" className="text-xs">
                      {open ? '▴' : '▾'}
                    </span>
                  </button>
                  <ul
                    id={`nav-${group.id}`}
                    className={`mt-1 sm:absolute sm:left-0 sm:top-full sm:z-20 sm:mt-2 sm:min-w-40 sm:rounded sm:bg-header sm:px-4 sm:py-2 sm:shadow-lg ${open ? 'sm:block' : 'sm:hidden'}`}
                  >
                    {group.links.map(({ to, label, end }) => (
                      <li key={to}>
                        <NavLink to={to} end={end} onClick={closeAll} className={linkClass}>
                          {t(label)}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
            <li>
              <NavLink to="/progress" onClick={closeAll} className={linkClass}>
                {t('nav.progress')}
              </NavLink>
            </li>
          </ul>
          {/* Desktop: pinned to the right end of the header; phones have theirs next to the menu button. */}
          <div className="hidden sm:ml-auto sm:block">
            <LanguageSwitch />
          </div>
        </nav>
      </header>
      <DeNotice />
      <main translate={isTranslatable(pathname) ? undefined : 'no'} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Suspense
          fallback={
            <p translate="no" className="text-slate-500">
              {t('loading')}
            </p>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <footer className="border-t border-slate-200 px-4 py-4 text-center text-sm text-slate-500 print:hidden">
        <p>{t('footer.disclaimer')}</p>
        <p>{t('footer.invented')}</p>
        {lang === 'de' && (
          <p>
            <button type="button" onClick={() => setDeNoticeDismissed(false)} className="underline">
              {t('footer.deNotice')}
            </button>
          </p>
        )}
      </footer>
    </div>
  )
}
