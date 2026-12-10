# Wave guides: cheat sheet and exam day

Read `translation/de/briefs/translator.md` first: it is binding (glossary, style, lessons from the
pilot, every "Rulings from wave …" section, concerns format). `<wave>` is `guides`.

Guides are whole-file translations, like lessons: `src/content/guides/<slug>.mdx` →
`src/content/guides/de/<slug>.mdx`. Glossary subsets: `translation/de/work/guides/guides-<slug>.glossary.json`
(search the full `src/content/i18n/de/glossary.json` before keeping any term English).

Structure rules (both guides):
- Same `meta` keys. `slug` and `updated` unchanged; `title` and `summary` translated. `links`: same entries in
  the same order, URLs switched from `/en-us/` to `/de-de/`, titles translated.
- The `import` line, every `{…}` expression (`{EXAM_FORMAT.minutes}`, `{MOCK.items}`, `href={SOURCES.…}`),
  every in-app link target (`/mock`, `/learn/2.2`, `/guides/cheat-sheet`, `/practice?weak=1`, `/progress`) and
  every table's shape stay exactly as they are. Every table column keeps a header. A bare `{` or `<` in prose breaks MDX.
- Same headings, same levels, same order (translated).
- German number format in prose ("45 bis 68 Sekunden", "1.000", "70 %"); no new facts, no numbers the English doesn't state.

Cheat sheet (`cheat-sheet.mdx`): it digests the 11 lessons, so every term must be the word the reviewed German
lesson uses: read `src/content/lessons/de/<groupId>.mdx` for each part. Domain headings keep the app's numbering and
weights but take the German domain titles from `src/content/i18n/de/blueprint.json` (`domain:1` … `domain:4`), e.g.
"## 1. <German title> (25–30 %)". Link titles: reuse the German titles the lessons' `links` use for the same URLs.
Rule-`both` terms get the English in brackets on first use in each domain part.

Exam day (`exam-day.mdx`): Microsoft's exam vocabulary follows the glossary (`kind: exam-phrase` and exam terms:
question types such as hot area, build list, active screen, case study; partial credit, proctor, accommodations,
retake policy, score report, review screen). The extra-time sentence follows the de-de study guide's wording:
"Wenn die Prüfung nicht in Ihrer bevorzugten Sprache verfügbar ist, können Sie eine zusätzliche Zeit von 30 Minuten
anfordern" (rephrased with "du"). Keep every fact exactly as stated; don't add facts from your own knowledge.

Checks: `npx vitest run src/i18n/mdx.de.test.ts src/content/guides.test.ts` and `npm run i18n:check`.

Concerns: `translation/de/concerns/guides-<slug>.jsonl`.
