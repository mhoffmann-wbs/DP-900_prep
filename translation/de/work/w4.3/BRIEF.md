# Wave w4.3: objective 4.3 (data visualization with Power BI)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w4.3`.

Reviewed references: domains 1–3 and objectives 4.1–4.2 (`src/content/questions/de/4.1.json`, `src/content/lessons/de/4.2.mdx`,
`src/content/flashcards/de/4.1.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w4.3/`:
- `questions-4.3-a` (4.3-001 … 4.3-023) → `out/questions-4.3-a.json`
- `questions-4.3-b` (4.3-024 … 4.3-045) → `out/questions-4.3-b.json`
- `questions-4.3-c` (4.3-046 … 4.3-070) → `out/questions-4.3-c.json`
- `flashcards-4.3` (14 cards) → `out/flashcards-4.3.json`
- lesson: `src/content/lessons/4.3.mdx` → write `src/content/lessons/de/4.3.mdx` (glossary subset:
  `lessons-4.3.glossary.json`). Copy the structure of `src/content/lessons/de/4.2.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Power BI and visualization terms are the heart of this objective (search `src/content/i18n/de/glossary.json`). Locked forms:
- **Map vs card trap**: German "Karte" means both. ALWAYS write "Karte (map)" and "Karte (card)" — in every option, value,
  statement and rationale where either occurs, not only on first use — so the two can never be confused. Give every visual in
  an option list the same shape (all "German (English)"), so neither stands out.
- Visuals: Balkendiagramm (bar chart), Säulendiagramm (column chart), Liniendiagramm (line chart), Kreisdiagramm (pie chart),
  Punktdiagramm (scatter plot), Matrix, Tabelle (table visual), „Wichtige Einflussfaktoren“ (key influencers), Analysebaum
  (decomposition tree), Q&A-Visual. Bar = horizontal, column = vertical: keep that distinction exact.
- Modeling: Datenmodell, Semantikmodell (semantic model), Measure, berechnete Spalte, Hierarchie, Beziehung, Sternschema,
  Faktentabelle, Dimensionstabelle, Datumstabelle, Zeitintelligenz, DAX, Power Query (English).
- Power BI: Power BI Desktop, Power BI-Dienst (service), Bericht, Dashboard, App, veröffentlichen, Aktualisierung,
  Speichermodus (Importmodus, DirectQuery, Direct Lake), Drilldown/Drillthrough, Copilot in Power BI, Arbeitsbereich.

Concerns: `translation/de/concerns/w4.3-<batch>.jsonl` (lesson batch name: `lessons-4.3`).
