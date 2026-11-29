# Build Plan — DP-900_prep

An interactive self-study web app for the **Microsoft Certified: Azure Data Fundamentals (DP-900)** exam.
The footer and README say: "Not affiliated with or endorsed by Microsoft. Microsoft, Azure, Microsoft Fabric and Power BI are trademarks of the Microsoft group of companies."

Authoritative sources (where they disagree with this plan, they win):
- Study guide, "Skills measured as of July 21, 2026" (page metadata updated 2026-11-14): https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/dp-900 (short link https://aka.ms/dp900-StudyGuide). It is the only source with the domain weights and bullets, and its change log lists the revisions.
- Certification page ("Last Updated 07/21/2026"): https://learn.microsoft.com/en-us/credentials/certifications/azure-data-fundamentals/. It covers the 45-minute duration, the 13 exam languages, the retake rule, the practice assessment (https://aka.ms/DP900-PA; the legacy one on Learn is no longer updated) and the sandbox.
- Course DP-900T00 (4 learning paths, 9 modules): https://learn.microsoft.com/en-us/training/courses/dp-900t00
- Exam duration and experience (45 min exam, 65 min seat time, "typically between 40-60 questions", question-type names, breaks, and no Learn access on Fundamentals exams): https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience
- Scoring (1–1,000 scale, pass at 700, "not 70%", partial credit per component, no guessing penalty, unscored items): https://learn.microsoft.com/en-us/credentials/certifications/exam-scoring-reports
- Online exams (OnVUE rules, ID, check-in): https://learn.microsoft.com/en-us/credentials/certifications/online-exams

Microsoft updates the English exam first, and translations follow about eight weeks later. Recheck the study guide's change log before every content phase.

---

## 1. Decisions so far

| Topic | Decision |
|---|---|
| Name | **DP-900_prep**: `github.com/mhoffmann-wbs/DP-900_prep` → `https://mhoffmann-wbs.github.io/DP-900_prep/` |
| Family | The fourth app after `../PCEP_prep`, `../LE-010_prep` and `../AIF-C01` (repo `AIF-C01_prep`). **AIF-C01 is the template**: it is also a non-coding cloud exam for non-technical learners. Port its code (quiz engine, progress store, drills, flashcards, sims registry, walkthroughs, guides, nav) and adapt it rather than rewriting. PCEP's in-browser runtime (Pyodide in Node for tests, lazy in the browser) is the model for the SQL runtime. |
| Audience | English-speaking, **non-technical** learners: business people, career changers and bootcamp students with no database background. Lessons explain everything from scratch and introduce SQL gently. |
| Theme | One invented company, **Brightspoke**, a city e-bike sharing service. Rides, payments and memberships are the OLTP data. Bike and dock IoT telemetry is the streaming data. Rider app profiles and preferences live in Cosmos DB. Maintenance photos, invoices and CSV/Parquet exports live in Blob and Data Lake storage, and shared ops documents in Azure Files. Ride analytics go to a warehouse or lakehouse, and ops and city reports to Power BI. Every person, place and figure is invented. |
| Pillars | **Learn** (lessons), **Check** (practice, question bank, mock exam, flashcards) and **Explore**: an in-browser SQL playground with auto-graded exercises, concept simulators, service drills and optional Azure/Fabric walkthroughs (§6). |
| Granularity | One lesson per **objective group** (11). Items carry a group id and the bullet(s) they test, so coverage is checked per bullet. |
| Item kinds | Microsoft style (§4). The core is `single`, `multi`, `yesno` (statement sets) and `dropdown` (sentence completion). The extended kinds `match` (drag and drop), `order` (build list) and `case` (case study) sit behind a learner toggle that is on by default. Multi-part items score **partial credit** per component, like the real exam. |
| Bank size | About **650 items** (§4). |
| Mock exam | 50 items in 45 minutes, **all scored**, allocated by domain weight. The report shows a scaled-score estimate against 700. |
| SQL engine | **PostgreSQL via PGlite** (WASM), pinned exactly, self-hosted and lazy-loaded. The same engine runs in Node for tests, so every SQL output in lessons, items and exercises is checked against a real database (§5). It doesn't run T-SQL, so the app teaches standard SQL and covers dialects as a concept. |
| Stack | Vite + React + TypeScript + Tailwind v4 + React Router + Zod + MDX + Vitest/RTL + oxlint + PGlite, the same versions as AIF-C01. A static SPA with no backend: progress lives in `localStorage` and can be exported and imported. |
| Azure account | Never needed. Walkthroughs are optional, state their cost and end with teardown, and never count toward readiness. The app never calls Azure and never stores credentials. |

## 2. Exam facts the app must mirror

| Fact | Value | Source | App consequence |
|---|---|---|---|
| Items | "typically between 40-60"; DP-900's count isn't published | exam-duration page | The mock has 50 items (the middle of the range), allocated by domain weight: **15 · 12 · 9 · 14** (§3). The exam-day guide says the real count varies. |
| Time | 45 min exam, 65 min seat time | exam-duration and certification pages | Countdown, flag for review and a review screen. |
| Score | Scaled 1–1,000, pass at **700**, "may not equal 70% of the points" | scoring page | The scaled score is a linear estimate from points earned, always labelled "estimate". The report shows pass/fail and percent by domain and objective group, like the real score report's bar chart by skill area. |
| Partial credit | "one point for each correctly answered component" on most multi-part questions | scoring page | `multi`, `yesno`, `dropdown`, `match` and `case` score per component. `order` is all-or-nothing, because Microsoft doesn't say how build lists are scored. |
| Guessing | No penalty; some items are unscored and not identified | scoring page | The mock warns about unanswered items on the review screen. |
| Question types | Microsoft names multiple choice, drag and drop, hot area, build list, case studies, active screen and labs, but won't say which exam uses which | exam-duration page | The bank covers the first five (§4). There's no lab kind; the SQL exercises are practice only. |
| Breaks | Allowed, but you can't return to questions you saw before the break | exam-duration page | Exam-day guide. |
| Learn access | "NOT available on Fundamentals exams" | exam-duration page | Exam-day guide: it's closed book. |
| Languages | 13; +30 min on request if yours isn't offered | certification page, study guide | Exam-day guide. |
| Price, renewal | Price depends on the country. "Fundamentals certifications do not expire" | certification page, renewal page | The exam-day guide states no price and no renewal (checked 2026-11-29). |

## 3. Blueprint → content map

`blueprint.ts` holds the domains, objective groups and bullets **verbatim** from the study guide (as of 2026-07-21). Microsoft doesn't number them, so the app does, in study-guide order: domain `1`–`4`, group `<domain>.<n>` (e.g. `2.1`) and bullet `<groupId>.<n>` (e.g. `2.1.2` = normalization). The domain 4 heading is "Describe an analytics workload" in the outline and "Describe an analytics workload on Azure" under skills at a glance. Keep both strings.

| Domain | Weight | Mock | Bank | Objective groups (bullets) and bank targets |
|---|---|---|---|---|
| 1 Describe core data concepts | 25–30% | 15 | 188 | 1.1 ways to represent data: structured, semi-structured, unstructured (3) **52** · 1.2 options for data storage: file formats, data stores, Azure datastores for use cases (3) **51** · 1.3 common data workloads: transactional, analytical (2) **34** · 1.4 roles: DBA, data engineer, data analyst (3) **51** |
| 2 Identify considerations for relational data on Azure | 20–25% | 12 | 154 | 2.1 relational concepts: features, normalization, SQL statements, database objects (4) **103** · 2.2 relational Azure data services: the Azure SQL family, open-source database services (2) **51** |
| 3 Describe considerations for working with non-relational data on Azure | 15–20% | 9 | 120 | 3.1 Azure storage: Blob, Files, Table (3) **72** · 3.2 Azure Cosmos DB: use cases, APIs (2) **48** |
| 4 Describe an analytics workload | 25–30% | 14 | 188 | 4.1 large-scale analytics: ingestion and processing, analytical data stores, Databricks and Fabric (3) **71** · 4.2 real-time analytics: batch vs. streaming, real-time services (2) **47** · 4.3 Power BI: capabilities, data models, choosing visualizations (3) **70** |

There are 11 groups and 30 bullets. Weights are ranges, so allocation uses the **midpoints** (27.5 / 22.5 / 17.5 / 27.5, normalized), split with `largestRemainder` (ties go to the earlier domain or group). Bank targets are split by domain, then by each group's bullet count. Readiness weights follow the same rule.

The blueprint also holds:
- **The service catalog** (`services.ts`), which replaces AIF's guide-derived list. Microsoft publishes no service list, so it holds the products the bullets and the DP-900T00 modules name: the Azure SQL family, Azure Database for PostgreSQL and MySQL, Azure Storage (Blob, Data Lake Storage Gen2, Files, Table), Cosmos DB and its APIs, Data Factory, Databricks, Synapse, Data Explorer, Purview, Fabric (OneLake, Lakehouse, Warehouse, Data Factory, and Real-Time Intelligence with Eventstream, Eventhouse, Real-Time hub and Activator), Stream Analytics, Event Hubs, and Power BI with Power BI Desktop. Each entry has a stable `id`, a `oneLiner`, a Learn overview `url`, the `modules` that name it, an optional `featureOf`, and an optional `status`. Drills, flashcards and lesson service chips derive from it.
- **Product status** (checked against Learn on 2026-11-27, the modules and the overview pages):
  - Azure Cosmos DB for PostgreSQL is "on a retirement path". Module 6 still mentions it as a separate offering, so it's taught only as that.
  - Data Factory in Fabric is "the next generation of Azure Data Factory".
  - Cosmos DB for NoSQL was "previously called the SQL API".
  - Cosmos DB for Table is the "newer" service, and Table storage "remains available".
  - The modules say "Data Lake Storage Gen2", while the docs drop "Gen2".
  - The Power BI Q&A visual is "being retired in February 2027".
  - None of the 9 modules names Synapse Analytics. It stays in the catalog because the study guide links its docs, but there are no lessons or items about it unless the modules bring it back.
  - None of the 9 modules names MariaDB or HDInsight, so neither is in the catalog.
  - The rule stands: check any product's status against Microsoft pages when writing about it, never from memory.

## 4. Question bank

**Targets.** 650 items, split as shown in §3. Every bullet needs **at least 8** items. `questionTarget()` computes the targets, and `npm run content:status` shows progress against them; tests don't enforce them.

**Kind mix** (bank-wide): about 85% core kinds (roughly 50% `single`, 15% `multi`, 12% `yesno` and 8% `dropdown`) and about 15% extended kinds (around 45 `match`, 35 `order`, and 12 `case` sets of 3–5 parts). The case parts make the extended share of scored questions a little higher.

**Item kinds.** A Zod discriminated union on `kind`. Every item shares `id` (`<groupId>-NNN`), `groupId`, `objectives[]` (bullet ids), optional `services[]`, `sourceLinks[]` and `sql` (§5), `stem` and `explanation`.

| `kind` | Microsoft name | Interaction | Scoring (points) |
|---|---|---|---|
| `single` | multiple choice | Pick 1 of 4. | 1 |
| `multi` | multiple choice, multiple answers | Pick N of 5+. The stem says "(Select TWO.)" and either "Each correct answer presents a complete solution" or "…part of the solution". | 1 per correct pick |
| `yesno` | hot area (statements) | 3 statements, each Yes or No. | 1 per statement |
| `dropdown` | hot area (sentence completion) | 1–3 blanks in a sentence or SQL snippet, each picked from 3–4 options. | 1 per blank |
| `match` | drag and drop | Drag 3–5 values to targets. There may be extra values, and a value may be usable more than once (flagged per item). Dropdowns keep it keyboard-friendly. | 1 per target |
| `order` | build list | Arrange 3–6 steps, or pick and order the steps from a larger list. ↑/↓ buttons. | all-or-nothing |
| `case` | case study | A Brightspoke scenario with 1–4 tabs (e.g. overview, existing environment, requirements) and 3–5 parts, each `single`, `multi`, `yesno` or `dropdown`. | parts are scored as above |

The practice "correct" means all points. The mock score is points earned over points possible, shown with the scaled estimate.

**Extended-kinds toggle**: one each for practice and the mock, both on by default. With it on, the mock swaps in about 8 extended items (at most one case set) while keeping each domain's count.

**Authoring rules** (✓ = enforced by tests):
- Scenario stems in Microsoft's style: "Brightspoke needs to store… Which Azure service should you use?" There's one defensible answer, and distractors are plausible Azure services or concepts, never joke options.
- ✓ The key letter of `single` items is at most 40% for any letter, and the key is the longest option at most 40% of the time (and, per the AIF follow-up, at least 15%). No duplicate stems. Explanations never mention option letters.
- ✓ `multi`: `correct.length === select`, at least 5 options. `yesno`: 3 statements, and a set isn't allowed to be all Yes or all No more than 25% of the time. `dropdown`: one key per blank. `match`: each target has exactly one value. `order`: no duplicate steps.
- ✓ Every `objectives[]` id belongs to the item's group, and every `services[]` id is in the catalog.
- ✓ Items with `sql` are run against the seed database in tests, and their stated result must match (§5).
- Explanations for non-technical learners: why the key fits the stated requirement, then why each distractor misses it.
- Every item is written for this app. Never reproduce live exam content (candidates are under NDA), the official practice assessment or third-party dumps.
- Any item stating a limit, tier, price or product status cites a Microsoft source in `sourceLinks`.

## 5. The SQL runtime

**Engine.** PGlite (Postgres in WASM), with its version pinned exactly in `package.json`. It's lazy-loaded only on pages that run SQL, and self-hosted with the build, with no CDN. In Node, tests use the same package.

**Seed database.** `src/sql/seed/` holds the DDL and data for Brightspoke: stations, bikes, riders, memberships, rides, payments and maintenance, small enough to read and big enough to aggregate. A normalized OLTP schema plus a small star schema (`fact_ride`, `dim_date`, `dim_station`, `dim_rider`) for the analytics lessons. Every run starts from a fresh copy, so a learner can't break later exercises.

**Where SQL runs:**
- **Lesson cells**: runnable, editable snippets in lessons 2.1 (statements and objects) and 1.3 and 4.1 (OLTP vs. OLAP queries).
- **Playground** (`/explore/sql`): free querying with a schema browser and saved snippets.
- **Exercises** (`/exercises`, §6c): auto-graded.
- **Items**: `dropdown` or `single` items that ask what a statement does or returns carry `sql`. The bank test runs it.

**Verification: never trust a hand-written result.** Tests execute every lesson cell, exercise solution and `sql` item against the seed database, and fail if the stated output, row count or error doesn't match.

**Dialect rule.** The exam is SQL-Server-flavoured, but Postgres is what runs. Items and cells use standard statements (DDL `CREATE`/`ALTER`/`DROP`; DML `SELECT`/`INSERT`/`UPDATE`/`DELETE`; joins, `GROUP BY`, views, indexes, stored procedures as a concept). T-SQL-only syntax such as `TOP` appears only in items about dialects, which aren't run. Lesson 2.1 explains T-SQL, PL/pgSQL and dialects in general.

## 6. Explore

### 6a. Concept simulators (`/explore/sims/:simId`)
Ported from AIF's registry: the copy and parameters are data (`src/content/sims/<simId>.json`), and the interaction is `src/sims/<simId>/` (`model.ts` with tests, `Sim.tsx`, `index.ts`). Each ends with 2–3 "now you try" items from the bank.

| Sim | What the learner does | Groups |
|---|---|---|
| Data shape sorter | Classifies Brightspoke artefacts (ride rows, app JSON, maintenance photos, CSV exports) as structured, semi-structured or unstructured, and sees each as a table, a document and a blob. | 1.1, 1.2 |
| File format inspector | Views the same rides as CSV, JSON, XML, Parquet and Avro: size, row vs. column layout, readability and schema. | 1.2 |
| Normalization step-through | Takes a flat rides spreadsheet through to related tables, watching the update, insert and delete anomalies disappear. | 2.1 |
| OLTP vs. OLAP | Runs the same question as a transaction-system query and as a star-schema query, comparing latency, row counts and the shape of the work (PGlite). | 1.3, 4.1 |
| Azure SQL chooser | Answers requirements (control of the OS? lift-and-shift? instance features? fully managed?) to land on SQL Server on a VM, Managed Instance or SQL Database. | 2.2 |
| Storage picker | Places files, objects, key-value data and shared folders on Blob (access tiers), Data Lake Storage Gen2, Files or Table. | 3.1 |
| Cosmos DB API picker | Matches workloads and existing apps to NoSQL, MongoDB, PostgreSQL, Table, Cassandra or Gremlin, and sees the same data in each API's model. | 3.2 |
| Pipeline builder | Puts the ingest → store → process → serve stages together for a batch and a streaming scenario, choosing ETL vs. ELT and a lakehouse vs. a warehouse. | 4.1, 4.2 |
| Streaming windows | Watches bike telemetry flow through tumbling, hopping and sliding windows, and compares the results with a nightly batch run. | 4.2 |
| Visual chooser | Picks the right Power BI visual for a question (trend, comparison, part-to-whole, map, KPI) and sees a mock-up. Also builds a star-schema model with relationships and hierarchies. | 4.3 |

All outputs are computed locally or precomputed; there are no live service calls.

### 6b. Service drills (`/explore/drills`)
Ported from AIF. **Which service?** decks give a Brightspoke requirement → 4 catalog services. **Sorters**: structured, semi-structured or unstructured; transactional or analytical; DBA, data engineer or data analyst; IaaS, PaaS or SaaS for the Azure SQL family; batch or streaming; DDL, DML or DCL statements. Misses can be replayed per deck.

### 6c. SQL exercises (`/exercises`, `/exercises/:exerciseId`)
There are about 25 graded tasks on the seed database, 1–4 per relational or analytics group. Each has a prompt, a starter query, hints and a reference solution. Grading runs the learner's query and the reference on fresh copies and compares the result sets (column names, rows and, where the task asks, order). DDL and DML tasks are graded by a follow-up check query. The exercises are data (`src/content/exercises/<groupId>.json`, one array per group, as in PCEP). Passing one counts toward an "exercises done" stat, not toward readiness.

### 6d. Flashcards (`/flashcards`, in the Quiz nav)
Ported from AIF: Leitner boxes 0–5, about 3–5 cards per bullet (roughly 120 written cards), plus service cards generated from the catalog, own decks and file sharing.

### 6e. Azure and Fabric walkthroughs (`/explore/walkthroughs/:id`, optional)
About 6 checklists in MDX, in the learner's own account: create an Azure SQL Database and query it, a storage account with Blob, Files and Table, a Cosmos DB account (NoSQL API), a Fabric lakehouse with a notebook or pipeline, a Fabric Eventstream to an Eventhouse, and a first Power BI report. Each has `meta.steps`, an **estimated cost**, a "stay cheap" note (free tiers and offers, trial capacity) and a mandatory `## Teardown`. Free offers, trial terms and prices are checked against Microsoft pages when written. These mirror the module exercises:
- Modules 4–6 need "an Azure subscription in which you have administrative access".
- Modules 7–8 need "a Microsoft Fabric account, or … a free trial".
- Module 9 needs "a computer running Microsoft Windows", since Power BI Desktop is "a free Windows application".

So the Power BI walkthrough offers a Windows path with Desktop and, if the Power BI service supports it, a browser path for Mac users.

## 7. Architecture

The same as AIF-C01 (see its `CLAUDE.md`), plus:
- `src/sql/`: the PGlite loader (lazy, singleton, with fresh-copy cloning of the seed DB), the result-set comparison, and the `SqlCell` and `SqlEditor` components.
- `src/test/pglite.ts`: a Node helper that loads the real engine for content tests.
- A progress store, key `dp900:progress`, with item stats and streak, mock results with points and scaled score, lessons read, toggles, flashcards, own decks, drills, exercises passed, saved playground snippets and walkthrough checklists.
- Readiness per group: coverage × accuracy, weighted by midpoint weight.
- `content:status`, `content:quality`, `content:links` and `content:sql`, which runs every SQL artefact against PGlite outside the tests to show diffs.

## 8. Phases

0. **Scaffold** (done 2026-11-27): AIF-C01's tooling and deploy workflow (`BASE_PATH=/DP-900_prep/`), the non-affiliation footer, and a teal and yellow theme (no Microsoft branding). Built:
   - `blueprint.ts`: verbatim, with 4 domains, 11 groups, 30 bullets, the 9 DP-900T00 modules and their exercise requirements, and the sources.
   - `services.ts`: 36 entries, each with its Learn overview page and the modules that name it.
   - The schema with all 7 kinds and `maxPoints()`.
   - The quality checks: AIF's, plus a 15% floor on the key being the longest option and the yes/no balance check.
   - The content tests, `content:status`, `content:quality` and `content:links` (53/53 links OK).
   - A home page with the skills measured.

   `content:sql` comes with the runtime in phase 2.
1. **Quiz engine** (done 2026-11-27): all 7 kinds render and grade with partial-credit points. Ported from AIF-C01, with `grade.ts`, `results.ts` and `ItemView` rewritten for points:
   - practice (by objective, domain, weighted mix, least mastered, weak spots), the question bank browser, and the mock exam (15 · 12 · 9 · 14 with the toggles; the report shows points and a scaled estimate by domain and objective)
   - the progress store (`dp900:progress` v1) and page
   - 7 seed items, one per kind, each checked against the module report: 1.1, 1.3, 1.4, 2.1, 3.2, 4.1 (case) and 4.2 (a build list with a distractor)
   - Build lists with distractors use an Actions list and an Answer area with Add and Remove buttons, so they work with the keyboard and on phones.
2. **SQL runtime** (done 2026-11-27): PGlite 0.5.16, pinned exactly; the 0.6 line was under two weeks old.
   - **Seed database:** 8 OLTP tables, a view, two indexes, and a star schema loaded from the OLTP tables. Rides and payments are generated deterministically.
   - **Runner and checks:** the runner keeps Postgres text values. Item `sql` checks and executed code dropdowns are verified in `npm test`, and `content:sql` prints real results to paste into content.
   - **UI:** `SqlCell` for lessons, and the playground at `/explore/sql`, with examples, a schema browser and Reset.
   - **Browser check:** headless Chrome ran a query against the production build. The database was ready in about 2 s, with no console errors and no horizontal scroll at 360 px.
   - **Fixes from screenshots:** the teal `brand` was darkened in both modes to pass WCAG AA contrast for white button text, and Yes/No answers got larger tap targets.
   - *Deferred:* saved playground snippets in progress (§7) wait until a learner-facing need shows up in phase 6.
3. **Lessons** (done 2026-11-27): 11 MDX lessons, about 24,900 words, each with `## Big idea`, `## Key concepts` (one `###` per bullet), `## At Brightspoke`, `## Azure services` and `## Exam traps`.
   - **How they were written:** I wrote lesson 2.1 as the reference, from module 3's units. Five agents wrote the other ten, two lessons each, from a shared brief.
   - **Sources:** every agent read every Learn unit of its modules (38 units in all). Each lesson cites its units in `links`.
   - **Volatile figures** appear only where the module states them, and were checked against the module report: tier minimum days, rehydration time, the Hyperscale size, free-tier figures, Cosmos DB partition and shared-throughput limits.
   - **SQL cells:** 21, all run in tests, including two failure demos (a foreign key, and an atomic transaction).
   - **Catalog:** grew to 43 entries: Database Migration Service, File Sync, Fabric mirroring, OneLake shortcuts, Real-Time Dashboards, IoT Hub and the Power BI service, each URL checked.
   - **Browser check:** every lesson renders at 360 px in light and dark mode with no overflow or console errors.
   - **Not in the lessons:** medallion layers appear in lesson 1.3 (module 1 covers them) but not in 4.1 (module 7 doesn't).
   - **Length:** lessons 1.1, 1.4 and 2.2 are shorter (1,700–2,000 words), because the agents kept to what the units state.
4. **Question bank** (done 2026-11-27): 650 items, every group at its target and every bullet at 8 or more.
   - **Kinds:** 323 single, 99 multi, 79 yesno, 53 dropdown, 48 match, 36 order and 12 case sets.
   - **Single-select keys:** A 89, B 87, C 83, D 89. The key is the longest option in 15–40% of single items per check, and was brought down to about 25% in 2.1 and 4.3 during review.
   - **SQL:** 43 artefacts (`sql` result and error checks plus code dropdowns) match the seed database.
   - **How it was built:** six agents wrote it from a shared brief, using each group's lesson as the fact base. Four review agents then read every item as a picky candidate and changed about 70 of them. They fixed arguable distractors (for example, a defensible single-region distractor, a sink/queue overlap, a swappable primary/composite key pair, and a build list whose order wasn't fixed), giveaways (a stem naming its answer, articles before blanks), out-of-scope distractors (lambda, kappa, medallion in 4.3), padded options, thin explanations, and missing `sourceLinks` on items that state limits, dates or product status.
   - *Known minor weaknesses:* a few weak distractors remain (for example 1.1-020 and 4.3-040). TCL and DQL appear only as wrong options in 2.1.
5. **Explore I** (done 2026-11-27): drills and flashcards, ported from AIF-C01. The progress store is now version 2, and version 1 data upgrades.
   - **Drills:** 13 decks written from the lessons: 5 "which service?" decks (61 cards) and 8 sorters (136 items). There's no scope sorter, because Microsoft publishes no service list.
   - **Flashcards:** 138 built-in cards with 4–5 per bullet, plus 43 generated service cards whose backs carry the catalog's status notes.
   - **Lesson pages** link to the objective's flashcards and drills.
   - **Checks:** every page was checked in Chrome at 360 px.
6. **Explore II** (done 2026-11-29): SQL exercises and the concept simulators.
   - **SQL exercises** (done 2026-11-29): 21 tasks, fewer than the planned 25, because only four groups have SQL to practise: 2.1 (11: SELECT, joins, INSERT/UPDATE/DELETE, CREATE TABLE, ALTER, a view, an index, normalizing districts), 1.3 (4: a point lookup, a transaction, two aggregates), 4.1 (4: star-schema queries, an INSERT … SELECT load, CREATE TABLE AS) and 4.3 (2: numbers for a card visual and a bar chart). Grading compares against the solution run live, and the progress store is now version 3. Checked in Chrome at 360 px.
   - **Concept simulators** (done 2026-11-29): all 10 from §6a, on AIF-C01's registry. I wrote `data-shapes` as the reference; three agents wrote the other nine from the lessons. Each has a tested pure model, and every seed figure or SQL statement a sim shows is checked on PGlite.
     - *Departures from §6a:* `streaming-windows` uses the course's own terms ("a count per interval", "a rolling window such as the last 30 seconds"), because module 8 doesn't name tumbling, hopping or sliding windows. `cosmos-apis` shows five APIs, because the lesson and catalog treat Cosmos DB for PostgreSQL as a separate offering on a retirement path. The OLTP vs. OLAP sim compares the shape of the work (tables, joins, rows touched), not latency, since timings on 60 rows mean nothing.
     - **Fix found on the way:** PGlite reports `affectedRows` as a running total across a batch, so the playground said "2 rows affected" for the second single-row INSERT. `runSql` now reports per-statement counts.
     - **Browser check:** all 10 at 360 px in light and dark mode, with no console errors. Two pages scrolled sideways (a grid without an explicit phone column) and were fixed.
7. **Walkthroughs and guides** (done 2026-11-29): six walkthroughs, the cheat sheet, the exam-day guide, and a mobile and accessibility pass. The progress store is now version 4.
   - **How they were written:** five agents worked from a shared brief, three on walkthroughs (two each) and one on each guide. They fetched every Microsoft fact on the day, and all 139 cited links resolve.
   - **Walkthroughs:** `azure-sql` (the free offer: 100,000 vCore seconds a month, auto-pause at the limit), `storage` (no free offer, so it costs pennies), `cosmos-db` (the free tier: 1,000 RU/s and 25 GB, one account per subscription, not serverless), `fabric-lakehouse` and `fabric-eventstream` (the 60-day Fabric trial, with Microsoft's Bicycle rentals sample as the stream), and `power-bi` (Desktop on Windows, or the browser route for Mac users).
   - **Inline data:** every CSV, row and stated total was checked against the seed in PGlite.
   - **Not included:** the lakehouse walkthrough has no notebook step, because the agent couldn't verify that flow. A few portal labels are hedged ("may differ").
   - **Exam-day guide:** Fundamentals certifications don't expire. The study guide, but not the certification page, gives the +30 minutes language rule. No price is stated, because Microsoft gives none. Reschedule deadlines are left to Pearson VUE's page.
   - **Mobile and accessibility pass:** a production build was checked with Chrome and axe-core: 46 routes at 360 px, in light and dark mode. No page scrolled sideways, and there were no console errors. The fixes:
     - Light-mode `slate-500` muted text was 4.41:1 on the page colour, so it was darkened to pass AA. Text in `slate-400` moved to `slate-500`, and red verdicts in the sims moved to `red-700`.
     - Two dark-mode buttons had light text on a light teal, and the yellow Check button had remapped text; the yellow button now uses a new `ink` token.
     - Code-dropdown selects had near-white text on white in light mode.
     - The practice session had no `h1`.
     - Lesson callouts were `aside` landmarks nested in the main content.
     - Scrolling code blocks, tables and result grids couldn't be reached by keyboard.
     - Some tables had empty header cells.

## 9. Open points

- The exact mock count (50) is an assumption inside Microsoft's 40–60. Revisit it if Microsoft publishes the DP-900 number.
- The scaled estimate is linear (700 at 70%), the same as AIF, because Microsoft says 700 isn't a fixed percentage. It's always labelled an estimate.
- Settled on 2026-11-27 (§3): the modules don't name Synapse, MariaDB or HDInsight, and Cosmos DB for PostgreSQL is retiring. Recheck the modules before phases 3 and 4, because they're updated often (learning-path pages were last updated 2026-10-28).
- Settled on 2026-11-29 (phase 7): walkthroughs work in any Azure subscription and rely on per-service free offers (Azure SQL free offer, Cosmos DB free tier), not on the free account's credit. The Fabric ones use the 60-day trial, which needs a work or school Entra sign-in (Microsoft documents a route for personal email through a free Azure account). Recheck these terms when the walkthroughs' `updated` dates get old.
