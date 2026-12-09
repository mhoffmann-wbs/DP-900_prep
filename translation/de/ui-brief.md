# Brief: move UI text into src/i18n (plumbing part 2)

Repo: /Users/markuswbs/Documents/DP-900_prep (React 19 + TypeScript + Vitest). Read CLAUDE.md sections
"German" and "Translation and crashes" first. Several agents work in this tree at the same time, each on
its own files. **Edit only the files your task lists, plus your own strings module
`src/i18n/strings/<area>.ts` and your own new test file.** Never edit `src/i18n/ui.ts`, `lang.ts`, other
strings modules, `pages.test.tsx` or another agent's files. Don't commit; the main session commits.

## Goal

Every piece of text a learner can see or hear in your files comes from `t('<area>.…')`, with English
**byte-identical to today** and a German version. Switching the language (stored `lang` in progress)
then switches your pages. Existing tests use English and must keep passing unchanged.

Includes: headings, paragraphs, buttons, labels, placeholders, `aria-label`, `title`, `alt`, empty
states, counts, toasts, error and feedback messages, text built in plain `.ts` helpers that ends up on
screen. Excludes: content from `src/content/` (blueprint titles, item stems, service one-liners, lesson
meta, sim JSON copy, deck/exercise titles from JSON). Those get German later through overlays; leave
them exactly as they are. Also excludes SQL, code, database values, ids, `console` text, comments.

## How

- `import { useT } from '../i18n/lang'` then `const t = useT()` in components; `t('learn.home.title')`,
  `t('quiz.points', { earned, possible })`. Outside React, take `lang` as a parameter and call
  `translate(lang, key, values)`; or return a key plus values and let the component translate.
- Keys: `<area>.<page or component>.<name>`, e.g. `check.mock.start`. Add them to **both** `en` and `de`
  in `src/i18n/strings/<area>.ts` (`de` must have every `en` key; a missing key is a type error).
- Placeholders `{name}`; German must use the same placeholders (tested).
- Plurals: two keys `….one` / `….other`, chosen with `count === 1`.
- Links or elements inside a sentence: keep the whole sentence as one string with a `{link}` placeholder
  and use `interpolate(t('…'), { link: <Link …>{t('…')}</Link> })` from `src/i18n/lang.ts`. Don't
  split sentences into lead/tail fragments.
- Numbers in prose: `formatNumber(lang, n)` from `lang.ts` (1.000 in German). Values the database
  prints (`'19.90'`, timestamps) stay untouched. `toLocaleString('en')` in prose becomes `formatNumber`.
- Percent: English `72%`, German `72 %` (put the sign in the string, not the number).
- Keep the existing `translate="no"` attributes exactly where they are.
- Code style: no semicolons, single quotes, 2 spaces, lines up to 150. **Never run Prettier** (it
  reformats whole files). Make minimal edits.

## German

- Address the learner as **du** (lowercase du/dein/dich), never Sie/Ihr/Ihnen (tested).
- Plain, friendly UI German. Short labels. Sentence case except nouns.
- Use these terms exactly (from the glossary, `src/content/i18n/de/glossary.json`):

  | English | German |
  |---|---|
  | exam | Prüfung (never "Examen") |
  | mock exam | Probeprüfung |
  | Objective (the app's 1.1–4.3) | Ziel (e.g. "Ziel 2.1"; plural Ziele) |
  | domain (the app's 1–4) | funktionale Gruppe (e.g. "Funktionale Gruppe 2"; never "Domäne") |
  | question | Frage |
  | case study | Fallstudie |
  | passing score | Mindestpunktzahl |
  | scaled score | skalierte Punktzahl (own wording) |
  | points | Punkte |
  | study guide | Studienleitfaden |
  | skills measured | gemessene Fähigkeiten |
  | practice assessment | Übungsbewertung |
  | learning path / module | Lernpfad / Modul |
  | review screen | Überprüfungsbildschirm |
  | Mark for review | zur Überprüfung markieren |
  | time remaining | verbleibende Zeit |
  | score report | Ergebnisbericht |
  | multiple choice / multi-select | Multiple Choice / Mehrfachauswahl |
  | drag and drop | Drag & Drop |
  | hot area / build list | Heißer Bereich (hot area) / Buildliste (build list) |
  | Yes / No | Ja / Nein |
  | lesson, cheat sheet, exam day | Lektion, Spickzettel, Prüfungstag |
  | practice (verb/page), questions, flashcards | Üben, Fragen, Karteikarten |
  | Explore, SQL playground, SQL exercises | Entdecken, SQL-Spielwiese, SQL-Übungen |
  | concept simulators, service drills, walkthroughs | Konzept-Simulatoren, Dienst-Drills, Anleitungen |
  | progress, readiness | Fortschritt, Prüfungsreife |
  | deck, card | Stapel, Karte |

- Azure/Fabric product names: look the name up in the glossary JSON (`grep -i`) and copy `de` exactly.
  A term you need that isn't in the glossary and isn't in this table: keep the English, and list it in
  your final report as a concern (`term`, English, suggested German, why).
- Don't use gendered job titles (Analystin); Brightspoke staff are named or get the English role.

## Done means

1. `npm run typecheck`, `npm run lint` and `npx vitest run <your test files> src/pages/pages.test.tsx src/i18n`
   pass. If typecheck fails only in files that aren't yours (another agent mid-edit), wait a minute and
   rerun; don't touch them.
2. A new test file `src/i18n/<area>.de.test.tsx` (`// @vitest-environment jsdom`) renders at least two of
   your pages or components in German (set it with `setLang('de')` from the progress store before render,
   reset in `afterEach`; look at the German tests at the end of `src/pages/pages.test.tsx` for the
   pattern) and asserts German headings/buttons are present.
3. `grep` your files for remaining English UI text in JSX and string literals; anything left on purpose
   (content, code) is justified in your report.
4. Final report (short): files changed, number of keys, anything left in English and why, term concerns.
