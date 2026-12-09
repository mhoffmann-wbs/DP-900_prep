# Wave w1.3: objective 1.3 (common data workloads: transactional and analytical)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w1.3`.

Reviewed references: objectives 1.1 and 1.2 (`src/content/questions/de/1.2.json`, `src/content/lessons/de/1.2.mdx`,
`src/content/flashcards/de/1.2.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w1.3/`:
- `questions-1.3` (1.3-001 … 1.3-034) → `out/questions-1.3.json`
- `flashcards-1.3` (10 cards) → `out/flashcards-1.3.json`
- lesson: `src/content/lessons/1.3.mdx` → write `src/content/lessons/de/1.3.mdx` (glossary subset:
  `lessons-1.3.glossary.json`). Copy the structure of `src/content/lessons/de/1.2.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Key glossary terms here: OLTP → "Onlinetransaktionsverarbeitung (OLTP)", OLAP → "analytische Onlineverarbeitung (OLAP)",
ACID → "ACID (Atomarität, Konsistenz, Isolation, Dauerhaftigkeit)"; check the batch glossary files for the rest
(transaction, batch, data warehouse …).

Concerns: `translation/de/concerns/w1.3-<batch>.jsonl` (lesson batch name: `lessons-1.3`).
