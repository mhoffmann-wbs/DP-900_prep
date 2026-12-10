# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Phases 0 (scaffold), 1 (quiz engine), 2 (SQL runtime), 3 (lessons), 4 (question bank) and 5 (drills and flashcards) are done. They cover the tooling, the Pages deploy, the blueprint, the service catalog, the item schema, and the content tests and scripts. They also cover practice, the question bank browser, the mock exam with partial-credit scoring, the progress store and page, and the full bank of 650 items. They also cover the PGlite runtime, with the Brightspoke seed database, verified SQL and the SQL playground. They also cover all 11 lessons. They also cover the service drills and flashcards. They also cover the SQL exercises and the 10 concept simulators. Phase 7 is done too: six Azure and Fabric walkthroughs, the cheat sheet, the exam-day guide, and a mobile and accessibility pass. All planned phases are built. **`PLAN.md` is the build plan and sets the order of work.** It records the decisions made, the blueprint → content map, the item kinds, the SQL runtime, the Explore pillar and the phases. As parts get built, describe them here (commands, file layout, gotchas), and mark phases done in `PLAN.md` §8 with the date.

## Purpose

**DP-900_prep** is a self-study web app for the **Microsoft Certified: Azure Data Fundamentals (DP-900)** exam, written in English for non-technical learners. It has three pillars:
- **Learn**: one lesson per objective group (11).
- **Check**: practice, the question bank, a mock exam of 50 items in 45 minutes (all scored, with partial credit), and flashcards.
- **Explore**: an in-browser PostgreSQL playground (PGlite) with auto-graded SQL exercises, concept simulators, service drills and optional Azure/Fabric walkthroughs.

Every scenario uses one invented company, **Brightspoke**, a city e-bike sharing service.

## Sister apps: port, don't rewrite

This is the fourth app in a family that shares one structure, stack and set of conventions:
- `../AIF-C01` (repo and Pages path `AIF-C01_prep`) is **the template**: a non-coding cloud exam for non-technical learners. Copy its tooling, `.github/workflows/deploy.yml`, `Layout.tsx` nav groups, quiz engine (`src/quiz/`), progress store, drills, flashcards, sims registry, walkthroughs, guides and content scripts, then adapt them. Its `CLAUDE.md` describes each piece.
- `../PCEP_prep` is the model for an in-browser runtime that also runs in Node for tests (Pyodide there, PGlite here) and for verifying every stated output against the real engine.
- `../LE-010_prep` has the same conventions plus a terminal emulator.

When a convention here is unclear, follow what those apps do.

## Authoritative sources

- The study guide, "Skills measured as of July 21, 2026", is the single source of truth for domains, weights (ranges), objective groups and bullets. `src/content/blueprint.ts` holds them verbatim. When the change log shows a new revision, update the blueprint first; the content tests then show what has to follow. The URLs for the guide, the certification page, course DP-900T00, exam duration, scoring and online exams are listed at the top of `PLAN.md`.
- Microsoft publishes no service list, so `services.ts` is built from the bullets and the DP-900T00 modules, and each entry cites its docs page.
- The footer and README say "Not affiliated with or endorsed by Microsoft."

## Architecture

- **Stack**: Vite 8, React 19, TypeScript 7, Tailwind v4, React Router 8 (imported from `react-router`), Zod 4, MDX (`@mdx-js/rollup` with `remark-gfm`; wired up but not used yet), Vitest 5 with RTL, oxlint, and PGlite (`@electric-sql/pglite`, pinned exactly at 0.5.16). The app is a static SPA.
- **Deploy**: `.github/workflows/deploy.yml` lints, tests, builds with `BASE_PATH=/DP-900_prep/`, copies `index.html` to `404.html` for deep links, and publishes to GitHub Pages on every push to `main`.
- **Translation and crashes**: browser page translation rewrites the text nodes React manages, and React then crashes on its next update (`NotFoundError` from `insertBefore`/`removeChild`). So `isTranslatable()` in `Layout.tsx` is an allow-list: only home, lessons, guides, the Explore overview and walkthroughs can be translated, and every other page (new ones included) gets `translate="no"` on `<main>`. Inside those pages, anything that changes after rendering (SQL cells, toggling buttons, counters) and all code carry `translate="no"`; put a changing count in its own `<span translate="no">`. The root route's `errorElement` is `src/app/RouteError.tsx`, which replaces the whole shell. `classifyError()` tells the learner to turn off translation or extensions, to reload after a deploy (missing lazy chunk), or just to reload.
- **Pages** are lazy-loaded in `src/app/routes.tsx`. Keep content imports out of `routes.tsx`, `Layout.tsx` and `main.tsx`. The main nav is `NAV_GROUPS` in `Layout.tsx`: dropdowns (Learn: lessons, cheat sheet, exam day; Quiz: practice, questions, flashcards, mock; Explore: overview, SQL playground, SQL exercises, concept simulators, service drills, walkthroughs) plus a standalone Progress link, and phones get a Menu button. Every page needs an `h1`.
- **UI wording**: an objective group is called an "Objective" in the UI, which is Microsoft's term for the outline's second level. The query parameter is `?objective=2.1`. In code it stays `groupId`, and `objectives` are the bullets.
- **Theme**: colour tokens (`brand` teal, `brand-dark`, `accent` yellow, `chalk`, `ink`, `page`, `header`, `code`) are set in `src/index.css` via `@theme`. Dark mode follows the OS by remapping the tokens and the slate scale once, so components don't use `dark:` variants. Don't use Microsoft's colours or logos.
  - Because of the remap, `bg-brand-dark` is a light teal in dark mode: buttons use `bg-brand text-chalk`, and text on `bg-accent` uses `text-ink`, which never remaps. Text inside a `bg-code` block inherits `text-chalk`, so a control in it that has a white background needs its own text colour.
  - Light-mode `slate-500` is overridden to `#5b6c85`, because Tailwind's version fails AA on the page colour. Use `slate-500` or darker for any text, and `slate-400` only for `aria-hidden` decoration.
- **`src/content/blueprint.ts`**:
  - `SOURCES` holds the URLs. `DOMAINS` carry weight ranges (`weight.min`/`max`; domain 4 also has `glanceTitle`). `GROUPS` are the 11 objective groups, with ids `<domain>.<n>`, the DP-900T00 `modules` that teach them, and their bullets (`objectives`, ids `<groupId>.<n>`). Every text is verbatim and the numbering is the app's own.
  - `LEARN_MODULES` lists the 9 course modules, with URLs and exercise requirements. `AUDIENCE` holds the study guide's audience profile.
  - `EXAM_FORMAT`: 40–60 items, 45 min (65 min seat time), 1–1,000, pass at 700. `MOCK` is 50 items in 45 min.
  - All allocations use `weightMid()`: `allocateItems()` (mock: 15 · 12 · 9 · 14) and `questionTarget()` (650 by domain, then by bullet count). `estimateScaledScore()` is linear on 1–1,000; always label it an estimate.
- **`src/content/services.ts`**: 43 products from the bullets and the modules, grouped by `category`. Each has a `oneLiner` (following the module wording), a Learn overview `url`, the `modules` that name it, an optional `featureOf` (APIs and components, e.g. Cosmos DB APIs, Fabric items) and an optional `status` (`retiring`, `successor` or `note`, from the overview page). An entry with no modules must explain why in `status`; Synapse is the only one. Questions tag services by `id`.
- **`src/content/schema.ts`**: a Zod union of seven item kinds:

  | Kind | Shape | Points |
  |---|---|---|
  | `single` | 4 options | 1 |
  | `multi` | 5–6 options; the stem must contain "(Select TWO.)" etc. | `select` |
  | `yesno` | 3 `statements`, each with `answer` and `rationale` | 3 |
  | `dropdown` | `template` with `{{1}}`…`{{3}}` in order; `blanks` of 3–4 `options` and an `answer`; `code: true` renders SQL | per blank |
  | `match` | `pairs` of `target` → `value`, optional `distractors`; `reuseValues` allows repeated values | per pair |
  | `order` | `steps` in the correct order, optional `distractors` | 1 |
  | `case` | `scenario` tabs (`heading`, `body`) and 3–5 `parts` of the first four kinds | sum of the parts |

  - Ids are `<groupId>-NNN`, and the field is `groupId`. Every question part has `objectives[]` (bullet ids). Items may have `services[]`, `sourceLinks[]` and a `sql` check (see SQL runtime). A dropdown with `code: true` is executed with its answers filled in (`completedTemplate()`), unless it sets `tsql: true`.
  - Helpers: `EXTENDED_KINDS`/`isExtended` (`match`, `order` and `case` sit behind the toggles), `itemObjectives()`, `scoredCount()` (mock questions: one per case part) and `maxPoints()`.
- **Questions**: `src/content/questions/<groupId>.json`, one array per group, loaded through `import.meta.glob` in `bank.ts`. `bank.test.ts` checks that each file holds only its own group, ids are unique, bullets belong to the item's group, services exist and the quality checks pass.
- **`src/content/quality.ts`**: the anti-giveaway checks, including on case parts:
  - no key letter in more than 40% of single-select questions
  - the key is the longest option in 15–40% of them
  - at most 25% of yes/no sets are all Yes or all No
  - no duplicates, compared on content (statements, template, targets, steps or scenario), because yes/no and dropdown stems are boilerplate
  - no option letters in explanations or rationales
- **Quiz engine** (`src/quiz/`, ported from AIF-C01):
  - `grade.ts`: a `Response` per kind (`PartResponse` covers the four kinds a case part can be). `scoreParts()` returns `Points` (`earned`/`possible`) per scored question, one per case part. `partPoints()` scores one question, and `sumPoints()` adds them up.
  - Scoring rules: wrong picks never cost points. `grade()` means full marks on every part, and practice stats, streaks and mastery use it. The mock score is points.
  - Build lists: an `order` response holds `order` (indexes into `orderCandidates()`, which is the steps and then the distractors) and `offered` (the scrambled source list). Without distractors the answer list starts full and scrambled, and the mock runner tracks "touched" for it. With distractors it starts empty, and the learner adds actions from the source list.
  - `answer.ts` `freshResponse()` scrambles build lists. `pools.ts` has `practicePool()` and `groupWeights()` (domain midpoint split by bullet count). `sampler.ts` has `buildMockExam` (15 · 12 · 9 · 14, about 8 extended questions with at most one case set, unseen items first, time scaled when the bank is short), `buildMixedSet`, `buildFocusSet` and `orderLeastMastered`.
  - `results.ts` `scoreMock`: points, percent, scaled estimate, and rows by domain and group. `ScoreTable` shows points, and `SessionReview` lists misses first.
  - `ItemView` renders all seven kinds and shows "n of m points" when an item is worth more than one:
    - single and multi: options lettered A–F, never shuffled.
    - yesno: one radio pair per statement, each a `group` named "Statement n".
    - dropdown: inline `select`s named "Blank n"; `code: true` renders them in a code block.
    - match: one `select` per target, listing values alphabetically. Values used elsewhere are disabled unless `reuseValues` is set.
    - order: ↑/↓ buttons, Add/Remove when there are distractors, and drag and drop.
    - case: scenario tabs (`tablist`) and parts as `region`s named "Question n of m".
    - The `keyboard` prop binds 1–6 and A–F for single and multi questions.
- **Pages**:
  - `/practice`: `?objective=2.1`, `?domain=2` or `?mix=25`, each optionally with `&focus=1`, or `?weak=1`.
  - `/questions`: filtered by `?objective=`/`?domain=`, `?kind=` and `?mastery=`. `/questions/:itemId` shows one item.
  - `/mock`, and `/progress` (readiness, toggles, export/import).
  - `components/ExtendedKindsToggle.tsx` holds the two toggles. `itemSummary()` in the schema gives list text; yes/no and dropdown stems are boilerplate, so their content is used instead.
- **SQL runtime** (`src/sql/`):
  - `seed/schema.sql` and `seed/data.sql` hold the Brightspoke database:
    - Normalized OLTP tables: `stations`, `bikes`, `riders`, `plans`, `memberships`, `rides`, `payments`, `repairs`.
    - The `active_members` view and two indexes.
    - A star schema (`fact_ride`, `dim_date`, `dim_station`, `dim_rider`) loaded from the OLTP tables with `INSERT … SELECT`.
    - Rides (60, 1–18 Sep 2026) and payments are generated deterministically. Rider 5 has no rides.
    - Changing the seed changes results, and the tests then show what to update.
  - `engine.ts`: `freshDatabase()` loads PGlite lazily, seeds it once, and returns a `clone()` (about 0.1 s). Close each clone when done. Import the engine only from lazy pages and tests, because PGlite is about 15 MB of WASM and data, emitted as self-hosted assets. `vite.config.ts` excludes PGlite from `optimizeDeps`.
  - `run.ts`: `runSql()` executes one or more statements and returns every result. Values are in Postgres text form (`TEXT_PARSERS`), so `'19.90'`, `'2026-09-01 07:00:00'`, booleans as `'t'`, and `null`. Changes report `affected` per statement (PGlite reports a running total, which `runSql` turns into differences), and an error undoes the whole batch. It also has `lastResultSet()` and `sameResult()` (ordered or not).
  - Item `sql` checks: `query` (defaulting to a code dropdown's completed template), optional `columns`, `rows` (strings or null, as the database prints them), `ordered`, or `error` (a substring). Without `rows` or `error`, the query only has to run.
  - `verify.ts` (`itemArtefacts()`, `checkArtefact()`) is shared by `sql.test.ts` and `npm run content:sql`. It runs in plain Node, so its imports carry `.ts` extensions. Get real results from `content:sql`, which prints the columns and rows; never type a result by hand.
  - `SqlViews.tsx` has `SqlEditor` (a textarea where Ctrl/Cmd+Enter runs) and `SqlResults`. `SqlCell` is for lessons: editable, and every run uses a fresh copy.
  - `/explore/sql` (`SqlPlaygroundPage`) keeps one database copy for the session, so CREATE then SELECT works, with Reset database. It has example buttons from `src/content/sql/examples.json` (`id` and `sql`; the button label is the UI string `sql.pg.example.<id>` in both languages; each one runs in tests; give ORDER BY a tie-breaker) and a schema browser read from `information_schema`.
  - Use standard SQL that runs in Postgres; dialect differences (TOP vs. LIMIT) are taught as concepts.
- **Lessons** (`src/content/lessons/<groupId>.mdx`; `2.1.mdx` is the reference template):
  - Each file exports `meta`, validated by `lessonMetaSchema`: `groupId`, `updated` (the date its facts were checked against Learn), `tldr`, `objectivesCovered` (all of the group's bullet ids), and `links`. Links may only point to learn.microsoft.com, azure.microsoft.com or www.postgresql.org; cite the Learn units the lesson relies on.
  - The body has these sections, in order: `## Big idea`, `## Key concepts` (at least one `###` per bullet), `## At Brightspoke`, `## Azure services` (a `<Services ids={['…']} />` list from the catalog, which shows each entry's status note) and `## Exam traps` (`<Callout title="…">` boxes).
  - `<SqlCell sql={`…`} />` makes a runnable, editable cell. `lessons.test.ts` runs every cell's SQL (found by `sqlCellsIn()`) on a fresh database. A cell that demonstrates a failure adds `error="…"` (text the error contains), which the component ignores. Don't state numeric query results in prose unless you checked them against the seed data.
  - Brightspoke staff in lessons: Priya Nair (DBA), Tomás Herrera (data engineer) and Mei Lin (data analyst). Never use gendered pronouns for them.
  - MDX is compiled with `remark-gfm`, so tables work, but a bare `{` or `<` in prose breaks the build. Give every table column a header (no empty first cell). `Services`, `Callout` (a `role="note"` box, not an `aside`), `SqlCell`, router-aware links, and a focusable `pre` and `table` (they scroll sideways on phones) come from `src/lessons/components.tsx`. Any other element that scrolls (`overflow-auto`) needs `tabIndex={0}`.
  - `/learn` lists lessons by domain. `/learn/:groupId` shows the lesson, the study guide's bullets, the group's DP-900T00 modules, the sources, Mark as read, practice links, and previous/next navigation.
- **Drills** (`/explore/drills`, `/explore/drills/:deckId`, `?misses=1` replays the learner's misses), ported from AIF-C01:
  - Decks are `src/content/drills/<deckId>.json`, validated by `drillDeckSchema`. A `which` deck has a Brightspoke requirement, the answer service id and exactly 3 distractor service ids, with an optional `why`. A `sort` deck has 2–4 `buckets`, and items each with a `bucket` and a `why`. Card ids are `<deckId>-NN` in file order and are stored in progress, so append, never renumber.
  - There are 13 decks: 5 "which service?" decks (relational, storage, Cosmos DB APIs, analytics, real-time) and 8 sorters (data shapes, data stores, workloads, roles, SQL statements, IaaS/PaaS, batch/stream, visuals). There is no scope sorter, because Microsoft publishes no service list.
  - `src/drills/round.ts` `buildRound()` samples 10 cards, shuffles the four choices, and alternates buckets in sorters.
  - Each deck's `groups` puts a "Drill:" link on those lessons. `/explore` is the hub; add each Explore tool to `TOOLS` in `ExplorePage.tsx`.
- **Flashcards** (in the Quiz nav: `/flashcards`, `/flashcards/review?deck=|objective=|all=1`, `/flashcards/deck/:deckId`), ported from AIF-C01:
  - Built-in cards are `src/content/flashcards/<groupId>.json` (`cardSchema`: `id` `<groupId>-cNN` in file order, `objectiveId`, `front`, `back`). There are 138, with 4–5 per bullet. The test requires at least 3, fronts of at most 30 words and backs of at most 70.
  - Don't write "What is X?" cards: `src/flashcards/decks.ts` generates the service deck (`svc-<serviceId>`) from every catalog entry, adding the status note to the back.
  - Decks: one per domain (`d1`…`d4`), `services`, and the learner's own. `schedule.ts` uses Leitner boxes 0–5 (0/1/3/7/16/35 days). `share.ts` exports and imports own decks (`app: 'dp-900-prep'`, `kind: 'flashcards'`).
  - Lessons link to "Flashcards for this objective".
- **SQL exercises** (in the Explore nav: `/exercises`, `/exercises/:exerciseId`):
  - Files are `src/content/exercises/<groupId>.json` (`exerciseSchema`): ids `<groupId>-eN` in file order (stored in progress, so append), `objectives`, `title`, `prompt` (blank-line paragraphs; `- ` and `1. ` lines become lists; `backticks` mark code), `starter`, `solution` and 1–3 `hints`. There are 21, in 1.3, 2.1, 4.1 and 4.3.
  - `check` is `{ kind: 'query', ordered }` (compares the last result set: column names, rows, order when `ordered`) or `{ kind: 'change', query, ordered }` (runs `query` after the learner's SQL, so DDL and DML are graded by what they leave behind; catalog checks read `information_schema` or `pg_indexes`).
  - `src/exercises/check.ts` `checkExercise()` runs the learner's SQL and the solution on separate fresh copies and returns a `CheckReport` with one plain-words problem (columns, then row count, then a missing row, then order) plus both result tables. No expected rows are stored, so they can't drift from the seed.
  - `exercises.test.ts` requires the solution to pass, the starter to fail, every result column of a query task to appear in the prompt in backticks, and an ORDER BY wherever order is checked.
  - Run shows results without grading; Check grades and records the attempt. Lessons list their objective's exercises, and Progress shows "SQL exercises solved" (not part of readiness).
- **Concept simulators** (`/explore/sims`, `/explore/sims/:simId`), ported from AIF-C01's registry:
  - Copy and parameters are `src/content/sims/<simId>.json` (`simSchema`: `objectives` as bullet ids, `takeaways`, 2–3 single or multi `tryItems` testing those bullets and never reused across sims, optional `links`, and `params`). The interaction is `src/sims/<simId>/`: `model.ts` (the params schema and pure logic), `model.test.ts`, `Sim.tsx` and `index.ts` (`defineSim(paramsSchema, () => import('./Sim'))`). `registry.ts` finds the folders, and `ui.tsx` has the shared Panel, Slider, Choice, Bar, Stat and Illustrative.
  - The 10: `data-shapes` (1.1, the reference), `file-formats` (1.2), `oltp-olap` (1.3, runs live SQL), `normalization` (2.1), `sql-chooser` (2.2), `storage-picker` (3.1), `cosmos-apis` (3.2), `pipeline` (4.1, 4.2), `streaming-windows` (4.2) and `visual-chooser` (4.3, mock-ups from seed numbers).
  - Every Brightspoke number a sim shows comes from the seed. Where a sim stores rows or SQL, its `model.test.ts` runs them on PGlite. Azure facts come from the lessons, cited in `links`.
  - On phones, give a grid an explicit `grid-cols-[minmax(0,1fr)]`; an implicit column grows to its widest content (a `pre` or a button row) and makes the page scroll sideways.
  - Lessons link to their group's sims ("Simulator: …").
- **Walkthroughs** (`/explore/walkthroughs`, `/explore/walkthroughs/:walkthroughId`, optional), ported from AIF-C01:
  - `src/content/walkthroughs/<id>.mdx` exports `meta` (`walkthroughMetaSchema`: `id`, `title`, `summary`, `updated`, `groups`, `minutes`, `needs`, `cost`, `stayCheap`, `steps`, `links`), listed in `WALKTHROUGH_ORDER`. The body has `## Before you start`, `## Steps`, `## What this shows for the exam` and `## Teardown`, in order. `meta.steps` must equal the `###` headings under Steps and Teardown, and Teardown needs at least one. `walkthroughs.test.ts` enforces this.
  - The six: `azure-sql` (2.1, 2.2; the Azure SQL Database free offer), `storage` (3.1; pennies, no free offer), `cosmos-db` (3.2; the Cosmos DB free tier, not serverless), `fabric-lakehouse` (4.1) and `fabric-eventstream` (4.2), both on the 60-day Fabric trial, which needs a work or school Entra sign-in, and `power-bi` (4.3; Desktop on Windows, or the service in a browser with a work or school account).
  - Inline Brightspoke data (station and ride rows, CSVs, rider documents) is copied from the seed, and so are the totals the text states. Nothing runs it in tests, so recheck it against PGlite if the seed changes.
  - The page shows what you need, the cost, the "stay cheap" note and a checklist. Ticked steps are stored by index in progress (`walkthroughs`), so append steps, never reorder them. They never count toward readiness. Lessons link to their group's walkthroughs.
- **Guides** (`/guides/:slug`, both in the Learn nav): `src/content/guides/<slug>.mdx` exports `meta` (`guideMetaSchema`: `slug`, `title`, `updated`, `summary`, `links`), listed in `GUIDE_ORDER`.
  - `cheat-sheet` digests the lessons domain by domain, so update it when a lesson's facts change.
  - `exam-day` takes the format from `EXAM_FORMAT`, `MOCK` and `SOURCES`. Its other facts come from the Microsoft pages it cites: breaks, closed book, partial credit, the +30 minutes language rule (stated only in the study guide), the retake policy, Fundamentals certifications not expiring, scheduling, ID and OnVUE. It states no price, because Microsoft gives none (it varies by country).
  - `GuidePage` has a Print button, and print styles are in `index.css`. `guides.test.ts` checks the slugs and that in-app links point to real lessons and guides.
- **German** (in progress; process and decisions live in the user-level skill `translate-prep-app-de`, status in `translation/de/STATUS.md`):
  - The language is `lang` in the progress store (`'en' | 'de'`), set by the EN | DE switch in the header or `?lang=…` on any link. `useLangSync()` in `Layout` keeps `<html lang>` in step. There is no route prefix.
  - UI strings are in `src/i18n/strings/<area>.ts` (`core`, `learn`, `quiz`, `check`, `cards`, `sql`; area keys start with `<area>.`), merged in `src/i18n/ui.ts`. `en` is the source, and `de` must have the same keys (`satisfies`, so a missing key is a type error). Components use `useT()` (`t('key', { name })`); plain modules take `lang` and call `translate()`. Plurals are `….one`/`….other` keys; a link inside a sentence uses `interpolate(t('…'), { link: <Link/> })`; prose numbers use `formatNumber(lang, n)`. `ui.test.ts` checks key clashes, placeholders, glossary bans and "du". Every page uses them, the simulators' `Sim.tsx` files included. Any new UI text needs both languages. App-specific German UI words (Fragenpool, Fragenmix, Prüfungsreife, …) are fixed in `translation/de/decisions.jsonl`.
  - In German, a note (`DeNotice` in `Layout`, dismissed state `deNoticeDismissed`, brought back from the footer) says the translation was made with AI help and links to `/glossary`. The nav shows "Glossar" only in German.
  - `src/content/i18n/de/glossary.json` is **generated**: edit the rulings in `scripts/i18n/build-glossary-de.py` and run `npm run i18n:glossary`. It copies source quotes from `translation/de/evidence/`. `src/content/glossary.ts` validates it (`glossaryEntrySchema`). Learners see `verified` and `decided` entries (decided ones carry a ◆ marker). `rule: 'both'` terms are always written "German (English)".
  - German content is **overlays**: `src/content/<area>/de/<same file>.json` holds only the text of each item, keyed by `id`, plus `srcHash` (`overlayTemplate()` makes one). `applyOverlay()` in `src/i18n/overlay.ts` lays it over the English item. Ids, answer keys, service ids, URLs, SQL (including `code: true` drop-downs), a "which service?" card's `distractors` and the keys and seed data a simulator's `params` match on (`PROTECTED_KEYS`; `services`, `needs`, `access` and `existing` only when they hold ids) are protected, so a sim link's `title` is translated but not its `url`. `src/sims/overlays.de.test.ts` parses every German sim's params with the sim's schema and keeps listed seed data English, and a drop-down `answer` follows its option by position. A missing, invalid or stale overlay gives back the whole English item.
  - Pages localize where they pick content: `useLocalize(area)` from `src/i18n/content.ts` (`loc(item)`, `loc.translated(item)`). Stats, ids and the sampler stay on English items. Drop-down and match responses hold option text, so **grade an item with the same object you render**: practice sessions, the mock exam and the question page localize once when they start and are keyed on the language. `useEnglishOnly(item)` and `<EnglishOnly />` show "Nur auf Englisch verfügbar" and set `lang="en"` on English content. Lessons, guides and walkthroughs are whole-file translations in `de/` folders, chosen by `lessonIn()`, `guideIn()` and `walkthroughIn()`. A German mock exam draws only from translated items (`translatedOnly()`). Tests can inject overlays with `setOverlaysForTest()`.
  - The blueprint and service catalog are TypeScript, so `src/i18n/catalog-items.ts` projects each domain, group, bullet, module and service onto an overlay item (ids `domain:1`, `group:2.1`, `objective:2.1.3`, `module:4`, service ids). The German is in `src/content/i18n/de/blueprint.json` and `services.json`. Show any title, bullet, module link or service text through `useCatalog()` (`cat.group(g).title`, `cat.title(id)`, `cat.service(s)`), or `catalogFor(lang)` in plain modules; in German it also points Learn links at de-de. Service names follow the glossary (`catalog.test.ts`). `src/i18n/mdx.de.test.ts` checks German MDX meta against English.
  - Translation waves: `node scripts/i18n/wave.ts prepare|lesson|review <wave> <area>/<file>[:parts]` writes batch files to `translation/de/work/<wave>/`, and `node scripts/i18n/check-overlay.ts <english.json> <overlay.json> --all` checks a batch before merging. Briefs for translators and reviewers are in `translation/de/briefs/`. `i18n:check` also enforces the fixed stem phrases (`src/i18n/phrases.ts`), identical `code` spans, drop-down blanks in order, and the glossary's `ui` entries (rider → Kunde, bike → E-Bike, never "null" for zero). German lessons use the headings in `REQUIRED_SECTIONS_DE`. German walkthroughs use `## Bevor du anfängst`, `## Schritte`, `## Was das für die Prüfung zeigt`, `## Aufräumen`, and write portal labels as **German** (English) from the verified table `translation/de/work/walkthroughs/labels-de.json`. `questions.de.test.ts` runs the quality checks on the German question set.
  - `npm run i18n:check` (`src/i18n/check.ts`, also run by `check.test.ts`) checks overlays against their English items, MDX structure and SQL cells, and words the glossary bans or hasn't settled. It prints coverage per area and lists stale overlays.
- **Progress** (`src/progress/store.ts`, key `dp900:progress`, version 5; versions 1–4 are upgraded by filling in defaults): item stats with a `streak`, mock results in points (`earned`/`possible`, `scaled`, domain rows), `lessonsRead`, the two toggles, `lang` and `deNoticeDismissed`, `drills` (per deck: rounds, best percent, longest run), `drillMisses`, flashcard review state (`cards`), own `decks` and `myCards`, `exercises` (attempts, `solvedAt`, the learner's latest SQL), and ticked walkthrough steps (`walkthroughs`). Components read it with `useProgress()`. `readiness.ts` has group readiness (coverage × accuracy, weighted by `groupWeights()`), the weak-spot drill and `masteryOf()`.
- **Tests**:
  - Tests run in Node. Component tests start with `// @vitest-environment jsdom`. PGlite runs in both (about 1 s per file), and the test timeout is 20 s.
  - Vitest runs without globals, so `src/test/setup.ts` registers `cleanup` itself.
  - `src/test/fixtures.ts` has one valid Brightspoke item per kind.
  - `src/pages/pages.test.tsx` renders the real routes with `createMemoryRouter` and waits for the lazy page's `h1`. It answers the seed items by their ids (`1.1-001`, `1.4-001`, `2.1-001`, `3.2-001`, `4.1-001`, `4.2-001`), so keep those items, or update the tests when you edit them.

## Rules that span the codebase

- **Content is data.** Lessons, questions, flashcards, drills, SQL exercises and walkthroughs are files under `src/content/`, validated with Zod and rendered generically. Simulators are the one exception: their interaction is a component in `src/sims/<simId>/`, while their copy stays data.
- **Azure facts are never written from memory.** Products get renamed and retired (Synapse vs. Fabric, MariaDB, Cosmos DB for PostgreSQL), and free tiers, limits and prices change. Check them against Microsoft Learn or docs pages, cite them in `sourceLinks` or the lesson's `links`, and run `npm run content:links`.
- **Never trust a hand-written SQL result.** Every lesson cell, exercise solution and `sql` item runs against the Brightspoke seed database in PGlite during tests. Use standard SQL that runs in Postgres. T-SQL-only syntax appears only in items about dialects, and those items aren't executed.
- Partial credit: `multi`, `yesno`, `dropdown`, `match` and `case` score a point per component, and `order` is all-or-nothing. Practice counts an item as correct only with all its points.
- Write every question for this app. Never reproduce live exam content (candidates are under NDA), the official practice assessment or question dumps. Explanations say why the key fits the requirement and why each distractor misses it, without option letters.
- Ids are stored in progress (items `<groupId>-NNN`, flashcards, drill cards, exercises and walkthrough steps), so append and never renumber.
- The app is static: no backend, no Azure calls, no credentials. Walkthroughs run in the learner's own account, are optional, state their cost and end with teardown.
- `src/progress/store.ts` is the only module that touches `localStorage`. On an unknown version it discards stored data, so when the shape changes, bump `VERSION`, add a migration in `load()` and `importProgress()`, and keep the Zod `ProgressSchema` in step.
- Use router `Link`s, never root-relative `<a href="/…">`: Pages serves the app under `/DP-900_prep/`.

## Commands

```bash
npm run dev               # Vite dev server
npm run build             # tsc -b + production build (BASE_PATH=/DP-900_prep/ for Pages)
npm run lint              # oxlint
npm run typecheck         # tsc -b
npm test                  # Vitest, run once
npx vitest run src/content/schema.test.ts   # single file
npx vitest run -t "allocates"               # single test by name
npm run content:status    # items per group vs. target, bullets below 8 items, kind mix
npm run content:quality   # anti-giveaway checks
npm run content:links     # fetch every cited URL (needs network; not part of npm test)
npm run content:sql [-- 2.1-004 ...]  # run SQL artefacts against the seed DB and print real results to paste
npm run i18n:check        # German overlays, MDX structure, glossary bans; coverage per area
npm run i18n:glossary     # rebuild the German glossary from scripts/i18n/build-glossary-de.py
```

The scripts run TypeScript directly with Node, so imports in `scripts/` use `.ts` extensions. Vitest caches `import.meta.glob` results: if a new question file doesn't show up in tests, run `npx vitest --clearCache`.
