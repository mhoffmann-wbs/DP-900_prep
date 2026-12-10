# Wave sims: the 10 concept simulators

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, every "Rulings from wave …" section, overlay rules, concerns format). `<wave>` is `sims`.

Batches in `translation/de/work/sims/`, one per simulator: `sims-<simId>.english.json`, `.template.json`,
`.glossary.json`. Write `out/sims-<simId>.json`: the template (an array with one overlay) with the English
text replaced by German. Keep `id` and `srcHash` exactly. The buttons and labels around the sim are already
German (`src/i18n/strings/sims.ts`, de part): read it, and match its wording where the same thing is named.

What a sim file holds:
- `title`, `description`, `intro`, `takeaways`: prose, translate.
- `tryItems`: 2–3 single or multi questions, like the question bank. Same rules as question items
  (fixed stem phrases such as "(Wähle ZWEI aus.)", no option letters, no bracket or article only on the key).
- `params`: the sim's settings. Translate the text the learner reads: labels, names of options, `why`,
  `note`, `text` of scenarios, `question`, `fits`, `bestFor`, `pickWhen`, `test`, `store`, `rules`, `brief`,
  `title`, `eventLabel`, and so on.

Keep exactly as in English (copy the English value unchanged into your file):
- seed data: column names (`ride_id`), station names (Old Mill Lane, Harbour Square), districts, rider names
  and emails, file names, JSON documents in `view.text` (they are stored data, field names and values
  included), graph vertex ids. In `file-formats`, `params.columns[].name`; in `normalization`,
  `params.stations[].name` and `params.insert.name`.
- in `sql-chooser`, `params.services[].model` ("IaaS"/"PaaS").
- product and API names as the glossary writes them ("Azure Cosmos DB for NoSQL", "Blob Storage" …).
- Machine fields (ids, `answer`, `stage`, `kind`, `layout`, `sql`, `rows`, `columns`, …) are not in the
  template at all: don't add them.

Terms: the glossary (`src/content/i18n/de/glossary.json`, search it in full before keeping a term English)
and the reviewed German lessons of the sim's objectives (`src/content/lessons/de/<groupId>.mdx`; a sim's
`objectives` are bullet ids such as "3.1.2" → lesson 3.1). Settled: rider → Kunde (table `riders` stays),
bike → E-Bike, access tiers "Heiße Zugriffsebene (Hot)" etc. as in lesson 3.1, "Karte (map)"/"Karte (card)",
bar = Balkendiagramm (horizontal), column = Säulendiagramm (vertical), DELETE = löschen, DROP = entfernen,
staff take no pronouns and a role title only where the English has one.

Check each file:
`node scripts/i18n/check-overlay.ts src/content/sims/<simId>.json translation/de/work/sims/out/sims-<simId>.json --all`
(0 errors; "still in English" warnings for seed data and product names are expected).

Concerns: `translation/de/concerns/sims-<simId>.jsonl`.
