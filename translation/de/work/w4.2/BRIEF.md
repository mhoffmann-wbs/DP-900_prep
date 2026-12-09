# Wave w4.2: objective 4.2 (real-time analytics)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w4.2`.

Reviewed references: domains 1–3 and objective 4.1 (`src/content/questions/de/4.1.json`, `src/content/lessons/de/4.1.mdx`,
`src/content/flashcards/de/4.1.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w4.2/`:
- `questions-4.2-a` (4.2-001 … 4.2-023) → `out/questions-4.2-a.json`
- `questions-4.2-b` (4.2-024 … 4.2-047) → `out/questions-4.2-b.json`
- `flashcards-4.2` (10 cards) → `out/flashcards-4.2.json`
- lesson: `src/content/lessons/4.2.mdx` → write `src/content/lessons/de/4.2.mdx` (glossary subset:
  `lessons-4.2.glossary.json`). Copy the structure of `src/content/lessons/de/4.1.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Real-time analytics terms are the heart of this objective; the glossary was just extended for it (search
`src/content/i18n/de/glossary.json`). Locked forms:
- Batchverarbeitung vs Streamverarbeitung (stream processing), Streamingdaten, Echtzeitanalysen, Ereignis, Latenz.
- Fabric Real-Time Intelligence (English): "der Eventstream", "das Eventhouse", "die KQL-Datenbank", "das KQL-Abfrageset",
  "Kusto Query Language (KQL)", "Echtzeit-Hub (Real-Time hub)", "Echtzeitdashboard (Real-Time Dashboard)",
  "Activator" (first use "Activator (Aktivator)"); in Activator a "Regel" (rule) and a "Warnung" (alert).
- Azure: Azure Stream Analytics, "Stream Analytics-Auftrag" (job) with "Eingabe"/"Ausgabe", Azure Event Hubs, Azure IoT Hub,
  "Spark Structured Streaming" (English), Delta-Tabelle, Apache Spark.
- Keep batch vs stream and "continuous"/"unbounded" scope words exact: a wrong scope word changes the answer.

Concerns: `translation/de/concerns/w4.2-<batch>.jsonl` (lesson batch name: `lessons-4.2`).
