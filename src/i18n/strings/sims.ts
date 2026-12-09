// Concept simulators (src/sims/<simId>/Sim.tsx and src/sims/ui.tsx).
// Keys start with "sims.". English is the source and must not change wording; German uses "du"
// and the glossary terms (src/content/i18n/de/glossary.json).

export const en = {} as const

export const de = {} as const satisfies Record<keyof typeof en, string>
