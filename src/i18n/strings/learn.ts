// Home, lessons, guides, Explore hub, walkthroughs, error page.
// Keys start with "learn.". English is the source and must not change wording; German uses "du"
// and the glossary terms (src/content/i18n/de/glossary.json).

export const en = {} as const

export const de = {} as const satisfies Record<keyof typeof en, string>
