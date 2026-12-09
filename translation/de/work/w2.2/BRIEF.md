# Wave w2.2: objective 2.2 (relational Azure data services)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w2.2`.

Reviewed references: objectives 1.1–1.4 and 2.1 (`src/content/questions/de/2.1.json`, `src/content/lessons/de/2.1.mdx`,
`src/content/flashcards/de/2.1.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w2.2/`:
- `questions-2.2-a` (2.2-001 … 2.2-024) → `out/questions-2.2-a.json`
- `questions-2.2-b` (2.2-025 … 2.2-051) → `out/questions-2.2-b.json`
- `flashcards-2.2` (10 cards) → `out/flashcards-2.2.json`
- lesson: `src/content/lessons/2.2.mdx` → write `src/content/lessons/de/2.2.mdx` (glossary subset:
  `lessons-2.2.glossary.json`). Copy the structure of `src/content/lessons/de/2.1.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Products are the heart of this objective. Use the glossary exactly: "Azure SQL-Datenbank", "Azure SQL Managed Instance",
"SQL Server auf virtuellen Azure-Computern", "Azure Database for PostgreSQL", "Azure Database for MySQL"; check the
batch glossary for deployment options, service tiers, "verwaltete Instanz", PaaS/IaaS, "Sicherung" (backup) and the
retirement notes. A product or feature name that is not in the glossary stays English and gets a `term` concern.
Glossary entries in `src/content/i18n/de/glossary.json` with `kind` product or feature win over anything you find elsewhere.

Concerns: `translation/de/concerns/w2.2-<batch>.jsonl` (lesson batch name: `lessons-2.2`).
