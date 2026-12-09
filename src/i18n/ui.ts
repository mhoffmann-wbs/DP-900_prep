// UI strings, split by area into src/i18n/strings/*.ts. English is the source; German must have exactly
// the same keys (a missing key is a type error). Exam terms in German follow the glossary
// (src/content/i18n/de/glossary.json), and the learner is addressed as "du".
// Placeholders are {name}; t() fills them in. Plurals are two keys, "….one" and "….other".
import * as core from './strings/core'
import * as learn from './strings/learn'
import * as quiz from './strings/quiz'
import * as check from './strings/check'
import * as cards from './strings/cards'
import * as sql from './strings/sql'
import * as sims from './strings/sims'

export const MODULES = { core, learn, quiz, check, cards, sql, sims } as const

export const en = { ...core.en, ...learn.en, ...quiz.en, ...check.en, ...cards.en, ...sql.en, ...sims.en } as const

export type UiKey = keyof typeof en

export const de = {
  ...core.de,
  ...learn.de,
  ...quiz.de,
  ...check.de,
  ...cards.de,
  ...sql.de,
  ...sims.de,
} as const satisfies Record<UiKey, string>

export const UI = { en, de } as const
