# Wave drills: the 13 service-drill decks

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, every "Rulings from wave …" section, overlay rules, concerns format). `<wave>` is `drills`.

Reviewed German references for the same concepts (reuse their words):
- lessons `src/content/lessons/de/<groupId>.mdx` and questions `src/content/questions/de/<groupId>.json`
  for the deck's `groups` (e.g. a deck with groups ["3.2"] → `lessons/de/3.2.mdx`).

Batches in `translation/de/work/drills/`, one per deck: `drills-<deckId>.english.json`, `.template.json`,
`.glossary.json`. Write `out/drills-<deckId>.json`: the template (an array with one overlay) with every
English text replaced by German.

Deck rules:
- Keep `id`, `srcHash` and `groups` exactly as in the template (groups are ids, not text).
- "which" decks (`cards` with `prompt` and `why`): the learner reads the Brightspoke requirement and picks
  one of four Azure services, whose names come from the app's catalog, not from your file. So the `prompt`
  must not name or hint at the answer service any more than the English does, and the German must not make
  a distractor fit. `why` names the answer service exactly as the glossary writes it.
- "sort" decks (`buckets` with `label`, `items` with `text` and `why`): bucket labels are short and parallel
  (all the same shape). An item's German must still belong in exactly its bucket and in no other.
- Deck `title` is a short question like the English ("Welcher relationale Datenbankdienst?"); `description`
  is one sentence addressed with "du" where the English addresses the learner.
- SQL keywords (SELECT, INSERT, DROP, GRANT …) and identifiers stay English. DELETE = "löschen",
  DROP = "entfernen" in prose.
- visuals deck: "Karte (map)" and "Karte (card)" always, as in wave 4.3.
- roles deck: generic role names as in `questions/de/1.4.json` (Datenbankadministrator, Data Engineer,
  Datenanalyst); named staff (Priya Nair, Tomás Herrera, Mei Lin) take no pronouns and no German job title.
- rider → Kunde, bike → E-Bike, station → Station.

Check each file: `node scripts/i18n/check-overlay.ts src/content/drills/<deckId>.json translation/de/work/drills/out/drills-<deckId>.json --all`
(0 errors; warnings for product names or SQL kept English are fine).

Concerns: `translation/de/concerns/drills-<deckId>.jsonl` (only for decks with concerns).
