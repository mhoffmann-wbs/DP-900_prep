# Wave w3.2: objective 3.2 (Azure Cosmos DB and its APIs)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w3.2`.

Reviewed references: domains 1 and 2 and objective 3.1 (`src/content/questions/de/3.1.json`, `src/content/lessons/de/3.1.mdx`,
`src/content/flashcards/de/3.1.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w3.2/`:
- `questions-3.2-a` (3.2-001 … 3.2-024) → `out/questions-3.2-a.json`
- `questions-3.2-b` (3.2-025 … 3.2-048) → `out/questions-3.2-b.json`
- `flashcards-3.2` (10 cards) → `out/flashcards-3.2.json`
- lesson: `src/content/lessons/3.2.mdx` → write `src/content/lessons/de/3.2.mdx` (glossary subset:
  `lessons-3.2.glossary.json`). Copy the structure of `src/content/lessons/de/3.1.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Cosmos DB terms are the heart of this objective; the glossary was just extended for it (search
`src/content/i18n/de/glossary.json`). Locked forms:
- API names stay English with "for": "Azure Cosmos DB for NoSQL", "… for MongoDB", "… for Apache Cassandra",
  "… for Apache Gremlin", "… for Table", "… for PostgreSQL" (the DP-900 module's "für" is a variant; don't use it).
- Consistency levels, always "German (English level name)" on first use in each item, rationale and lesson section:
  "starke Konsistenz (Strong)", "begrenzte Veraltung (Bounded Staleness)", "Sitzungskonsistenz (Session)",
  "konsistentes Präfix (Consistent Prefix)", "letztliche Konsistenz (Eventual)". In option lists give every level the
  same form so none stands out. Their order (strongest to weakest) must stay exactly as in English.
- Durchsatz, "Anforderungseinheiten (RU)" / "RU/s", bereitgestellter Durchsatz, Autoskalierung, Element/Elemente (item),
  "Gültigkeitsdauer (TTL)", Replikat, Failover, Latenz ("im einstelligen Millisekundenbereich"), Konsistenzebene,
  Partitionsschlüssel, Container, globale Verteilung, Schreibvorgänge in mehreren Regionen, Spiegelung (Mirroring), serverlos.

Concerns: `translation/de/concerns/w3.2-<batch>.jsonl` (lesson batch name: `lessons-3.2`).
