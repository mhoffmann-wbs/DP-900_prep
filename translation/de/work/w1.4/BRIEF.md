# Wave w1.4: objective 1.4 (roles and responsibilities for data workloads)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w1.4`.

Reviewed references: objectives 1.1–1.3 (`src/content/questions/de/1.3.json`, `src/content/lessons/de/1.3.mdx`,
`src/content/flashcards/de/1.3.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w1.4/`:
- `questions-1.4-a` (1.4-001 … 1.4-026) → `out/questions-1.4-a.json`
- `questions-1.4-b` (1.4-027 … 1.4-051) → `out/questions-1.4-b.json`
- `flashcards-1.4` (13 cards) → `out/flashcards-1.4.json`
- lesson: `src/content/lessons/1.4.mdx` → write `src/content/lessons/de/1.4.mdx` (glossary subset:
  `lessons-1.4.glossary.json`). Copy the structure of `src/content/lessons/de/1.3.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Roles (the heart of this objective). As exam concepts, use the glossary: "Datenbankadministrator" (official, Microsoft's
term), "Data Engineer" (keep English), "Datenanalyst" (official). Plurals: Datenbankadministratoren, Data Engineers,
Datenanalysten. Where a sentence talks about people in the role generically and reads naturally, you may use
"die Rolle Datenbankadministrator" or plural forms; never "Administrator:in" or "*innen". On first use in each item or
lesson section, add the English in brackets where it differs: "Datenbankadministrator (database administrator)",
"Datenanalyst (data analyst)". Don't put that bracket only on a key option: put it in the stem or explanation instead.
Brightspoke staff keep English role titles and no pronouns: "Priya Nair, Database Administrator bei Brightspoke",
"Tomás Herrera, Data Engineer", "Mei Lin, Data Analyst".

Concerns: `translation/de/concerns/w1.4-<batch>.jsonl` (lesson batch name: `lessons-1.4`).
