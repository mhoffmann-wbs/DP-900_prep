# Wave w4.1: objective 4.1 (large-scale analytics: data warehouses, lakehouses, Fabric, Data Factory)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w4.1`.

Reviewed references: domains 1–3, especially 1.3 (workloads, star schema, medallion) and 3.2 (`src/content/questions/de/1.3.json`, `src/content/lessons/de/3.2.mdx`,
`src/content/flashcards/de/1.3.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w4.1/`:
- `questions-4.1-a` (4.1-001 … 4.1-022) → `out/questions-4.1-a.json`
- `questions-4.1-b` (4.1-023 … 4.1-043) → `out/questions-4.1-b.json`
- `questions-4.1-c` (4.1-044 … 4.1-071) → `out/questions-4.1-c.json`
- `flashcards-4.1` (15 cards) → `out/flashcards-4.1.json`
- lesson: `src/content/lessons/4.1.mdx` → write `src/content/lessons/de/4.1.mdx` (glossary subset:
  `lessons-4.1.glossary.json`). Copy the structure of `src/content/lessons/de/3.2.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Analytics and Microsoft Fabric terms are the heart of this objective; the glossary was just extended for it (search
`src/content/i18n/de/glossary.json`). Locked forms:
- Fabric items keep English names with their article: "das Lakehouse", "das Warehouse", "das Eventhouse", "der Eventstream",
  "das Notebook", "der Dataflow Gen2"; a Fabric item in general is an "Element". "Spiegelung (Mirroring)" and
  "OneLake-Verknüpfungen (shortcuts)" on first use. "SQL-Analyseendpunkt".
- Data warehouse terms: Data Warehouse, Data Lake, Data Lakehouse (English), Sternschema, Schneeflockenschema,
  Faktentabelle, Dimensionstabelle, "Ersatzschlüssel (surrogate key)", Delta Lake (format) and Delta-Tabelle,
  Parquet, Apache Spark, "Massively Parallel Processing (MPP)".
- Data Factory: Pipeline, Aktivität, "Kopieraktivität (Copy activity)", "verknüpfter Dienst" (linked service),
  Orchestrierung / orchestrieren, Datenerfassung (noun); verbs "erfassen" or "in ein Lakehouse aufnehmen".
- ETL/ELT forms from the glossary; Medallion-Architektur with Bronzeschicht/Silberschicht/Goldschicht.
- Azure Synapse Analytics: say only what the English says about its status.

Concerns: `translation/de/concerns/w4.1-<batch>.jsonl` (lesson batch name: `lessons-4.1`).
