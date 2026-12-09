# Wave w3.1: objective 3.1 (Azure Storage: Blob, Files, Table, Data Lake Storage Gen2)

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, rulings from waves 1.1 and 1.2, fixed exam phrases, overlay rules, concerns format). `<wave>` is `w3.1`.

Reviewed references: all of domains 1 and 2 (`src/content/questions/de/2.2.json`, `src/content/lessons/de/2.2.mdx`,
`src/content/flashcards/de/2.2.json`). Reuse their words for the same concepts.

Batches in `translation/de/work/w3.1/`:
- `questions-3.1-a` (3.1-001 … 3.1-023) → `out/questions-3.1-a.json`
- `questions-3.1-b` (3.1-024 … 3.1-045) → `out/questions-3.1-b.json`
- `questions-3.1-c` (3.1-046 … 3.1-072) → `out/questions-3.1-c.json`
- `flashcards-3.1` (13 cards) → `out/flashcards-3.1.json`
- lesson: `src/content/lessons/3.1.mdx` → write `src/content/lessons/de/3.1.mdx` (glossary subset:
  `lessons-3.1.glossary.json`). Copy the structure of `src/content/lessons/de/2.2.mdx`: same `meta` keys,
  `groupId`, `objectivesCovered` and `updated` unchanged, link URLs switched from `/en-us/` to `/de-de/`
  (link titles translated), German section headings `## Das Wichtigste in Kürze`, `## Wichtige Konzepte`,
  `## Bei Brightspoke`, `## Azure-Dienste`, `## Prüfungsfallen`; one `###`/`####` per English one, same level.
  Components (`<Services ids=…/>`, `<Callout title="…">`, `<SqlCell sql={`…`} />`) keep their props except
  translated `title` text; SQL inside cells is unchanged (SQL comments may be translated). A bare `{` or `<`
  in prose breaks MDX. Rule-`both` terms get the English in brackets on first use in each section.
  Don't state query results in prose that the English doesn't state.
  Check: `npx vitest run src/i18n/mdx.de.test.ts src/content/lessons.test.ts` and `npm run i18n:check`.

Storage terms are the heart of this objective, and the glossary was just extended for it (search
`src/content/i18n/de/glossary.json`). The biggest trap is the access tiers: German "kalt" means **Cool**, and Cold keeps
its English name. Always write the tier as the glossary says, with the English on first use in every item, rationale and
lesson section: "heiße Zugriffsebene (Hot)", "kalte Zugriffsebene (Cool)", "Zugriffsebene „Cold“", "Archivzugriffsebene
(Archive)". Never use "kalt"/"kühl" loosely for Cold, and never let the German make Cool and Cold interchangeable: if a
sentence could be read either way, raise a `meaning` blocker. When an option list contains several tiers, give each the
same form so no option is longer or more English than the others.
Other locked terms: Richtlinie zur Lebenszyklusverwaltung, Rehydrierung (rehydration) / rehydrieren, lokal redundanter /
zonenredundanter / georedundanter Speicher (LRS/ZRS/GRS), Redundanz, Zugriffssteuerungsliste (ACL), AzCopy, Gebühr für
frühzeitiges Löschen, Standard-/Premium-Leistungsstufe, Speicherkonto, Dateifreigabe, Blockblob/Seitenblob/Anfügeblob
(rule both), Partitionsschlüssel, Zeilenschlüssel, hierarchischer Namespace, Azure-Dateisynchronisierung (Azure File Sync).

Concerns: `translation/de/concerns/w3.1-<batch>.jsonl` (lesson batch name: `lessons-3.1`).
