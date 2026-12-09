# Wave w1.2: objective 1.2 (data storage options: file formats and databases)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, fixed exam phrases, overlay rules, concerns format). In it, `<wave>` is `w1.2`.

Reference translation of the same kind (already reviewed): objective 2.1 —
`src/content/questions/de/2.1.json`, `src/content/flashcards/de/2.1.json`, `src/content/lessons/de/2.1.mdx`.
Match its tone and the way it handles terms.

Batches in `translation/de/work/w1.2/`:
- `questions-1.2-a` (1.2-001 … 1.2-026) → `out/questions-1.2-a.json`
- `questions-1.2-b` (1.2-027 … 1.2-051) → `out/questions-1.2-b.json`
- `flashcards-1.2` (14 cards) → `out/flashcards-1.2.json`
- lesson: `src/content/lessons/1.2.mdx` → write `src/content/lessons/de/1.2.mdx` (glossary subset:
  `lessons-1.2.glossary.json`). Copy the structure of `src/content/lessons/de/2.1.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###` per English `###`.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged. A bare `{` or `<` in prose breaks MDX.
  Rule-`both` terms get the English in brackets on first use in each section.
  Check: `npx vitest run src/i18n/mdx.de.test.ts` and `npm run i18n:check` (look at lines for lessons/1.2).

Concerns: `translation/de/concerns/w1.2-<batch>.jsonl` (lesson batch name: `lessons-1.2`).

Also binding for this wave (full glossary, not always caught by the subset script): column-family
database → "Spaltenfamiliendatenbank (column-family database)" on first use; graph database →
"Graphdatenbank"; key-value store → "Schlüssel-Wert-Speicher (key-value store)" on first use;
delimited text file → "durch Trennzeichen getrennte Textdatei". Format names (CSV, JSON, XML, Parquet,
Avro, ORC) stay English. Objective 1.1 (`src/content/questions/de/1.1.json`, lesson `de/1.1.mdx`) is the
nearest reviewed reference: reuse its words (Trennzeichen, Binärdatei, Blob, Schema, Entität, Attribut,
"reine Textdatei", "gespeicherte Routen").
