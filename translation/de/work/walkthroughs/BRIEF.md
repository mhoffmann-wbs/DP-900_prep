# Wave walkthroughs: the six Azure and Fabric walkthroughs

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the pilot,
every "Rulings from wave …" section, concerns format). `<wave>` is `walkthroughs`.

Whole-file translations, like lessons: `src/content/walkthroughs/<id>.mdx` → `src/content/walkthroughs/de/<id>.mdx`.
Glossary subsets: `translation/de/work/walkthroughs/walkthroughs-<id>.glossary.json` (search the full
`src/content/i18n/de/glossary.json` before keeping any term English).

## Portal labels (the heart of this wave)

`translation/de/work/walkthroughs/labels-de.json` holds Opus's rulings for every button, tab, field and menu
label, each checked against Microsoft's de-de pages (evidence in `translation/de/evidence/walkthrough-ui-*.json`).
The learner's portal may be in German or English, so:
- A label with a German value: write **German** (English), e.g. **Überprüfen + erstellen** (Review + create).
  In a click path, bracket each part: **Daten abrufen** (Get data) > **Text/CSV**.
- A label with `null`: write the **English** label alone. Never translate it yourself.
- A bold span not in the table (emphasis, a concept, a product, data the learner types such as `57` or
  `Bicycle rentals`): concepts follow the glossary, products and typed data stay exactly as they are.
- Read the `notes` in labels-de.json (tiers, Bicycle rentals, Zugriffsstufe for Azure Files, Übersicht).
- Text the learner types or pastes (names such as `brightspoke-rides`, CSV rows, JSON documents, SQL, KQL,
  file contents) stays exactly as in English, character for character.

## Structure

- `meta`: same keys. `id`, `updated`, `groups`, `minutes` unchanged; `links` same entries in the same order,
  URLs `/en-us/` → `/de-de/` (azure.microsoft.com pricing URLs: `/en-us/` → `/de-de/` too), titles translated.
  `title`, `summary`, `needs`, `cost`, `stayCheap` translated. `steps`: one German entry per English step, same
  order (ticked steps are stored by index), and each must equal its `###` heading below, character for character.
- Body headings, in this order: `## Bevor du anfängst`, `## Schritte`, `## Was das für die Prüfung zeigt`,
  `## Aufräumen`. The `###` headings under Schritte and Aufräumen are exactly the `meta.steps` entries.
- In-app links (`[3.1](/learn/3.1)`), code spans, tables (every column with a header) unchanged.
  A bare `{` or `<` in prose breaks MDX.
- Costs, free amounts, limits and durations: exactly as the English states them (German number format in prose:
  "60 Tage", "0,5 GB"). No facts of your own.
- Rule-`both` glossary terms get the English in brackets on first use in each section.

Checks: `npx vitest run src/i18n/mdx.de.test.ts src/content/walkthroughs.test.ts` and `npm run i18n:check`.

Concerns: `translation/de/concerns/walkthroughs-<id>.jsonl`.
