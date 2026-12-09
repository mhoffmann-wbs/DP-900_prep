# Wave w1.1: objective 1.1 (structured, semi-structured and unstructured data)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, fixed exam phrases, overlay rules, concerns format). In it, `<wave>` is `w1.1`.

Reference translation of the same kind (already reviewed): objective 2.1 —
`src/content/questions/de/2.1.json`, `src/content/flashcards/de/2.1.json`, `src/content/lessons/de/2.1.mdx`.
Match its tone and the way it handles terms.

Batches in `translation/de/work/w1.1/`:
- `questions-1.1-a` (1.1-001 … 1.1-025) → `out/questions-1.1-a.json`
- `questions-1.1-b` (1.1-026 … 1.1-052) → `out/questions-1.1-b.json`
- `flashcards-1.1` (12 cards) → `out/flashcards-1.1.json`
- lesson: `src/content/lessons/1.1.mdx` → write `src/content/lessons/de/1.1.mdx` (glossary subset:
  `lessons-1.1.glossary.json`). Copy the structure of `src/content/lessons/de/2.1.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###` per English `###`.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged. A bare `{` or `<` in prose breaks MDX.
  Rule-`both` terms get the English in brackets on first use in each section.
  Check: `npx vitest run src/i18n/mdx.de.test.ts` and `npm run i18n:check` (look at lines for lessons/1.1).

Concerns: `translation/de/concerns/w1.1-<batch>.jsonl` (lesson batch name: `lessons-1.1`).
