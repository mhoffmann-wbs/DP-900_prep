# Wave exercises: the 21 SQL exercises

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, every "Rulings from wave …" section, overlay rules, concerns format). `<wave>` is `exercises`.

Batches in `translation/de/work/exercises/`: `exercises-1.3`, `exercises-2.1`, `exercises-4.1`, `exercises-4.3`
(`.english.json`, `.template.json`, `.glossary.json`). Write `out/exercises-<groupId>.json`: the template with
every English text replaced by German. Keep `id` and `srcHash` exactly.

The overlay holds only `title`, `prompt` and `hints`. The starter SQL, the solution and the check stay English
and are not in your file. The learner writes SQL against an English database, so:
- Everything in backticks stays **exactly** as it is, character for character: column and table names,
  values, whole SQL snippets (`WHERE district = 'Harbourside'`, `ORDER BY capacity DESC`). The checker
  compares the backtick spans with the English and fails on any difference. Don't add or remove backticks.
- Seed data values in prose stay as the database has them: district and station names (Harbourside,
  Old Town …), plan names, bike models, status values ('in repair'). Write "im Bezirk `Harbourside`" only if
  the English has backticks; otherwise "im Bezirk Harbourside".
- SQL keywords in prose stay English (WHERE, JOIN, GROUP BY, a LEFT JOIN). DELETE = "löschen",
  DROP = "entfernen" when described in prose; "Zeile" (row), "Spalte" (column), "Ansicht" (view),
  "Abfrage" (query), "Fremdschlüssel", "Primärschlüssel", "Einschränkung" (constraint), "Index"/"Indizes".
- `prompt` keeps its layout: blank-line paragraphs, lines starting "- " or "1. " stay list lines.
- Every requirement stays exactly as strict: column list, sort order ("größte zuerst"), filters, ties,
  "one row per …". A German prompt that lets a different result count as right, or makes the solution wrong,
  is a blocker.
- `title`: short, like the English ("Stationen am Hafen"). Hints address the learner with "du".
- rider → Kunde (but the table is `riders`), bike → E-Bike (table `bikes`), ride → Fahrt, station → Station.

Reviewed German references for the same concepts: `src/content/lessons/de/<groupId>.mdx` and the SQL
playground text in `src/i18n/strings/sql.ts` (de part).

Check each file: `node scripts/i18n/check-overlay.ts src/content/exercises/<groupId>.json translation/de/work/exercises/out/exercises-<groupId>.json --all`
(0 errors).

Concerns: `translation/de/concerns/exercises-<groupId>.jsonl`.
