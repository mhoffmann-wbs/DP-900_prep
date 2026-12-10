# German translation: status

Process: user-level skill `translate-prep-app-de`. This folder is the audit trail and is never imported by `src/`.

## Step 0: exam language (checked 2026-12-09)

- **The exam is offered in German.** The certification page (en-us) says: "This exam is offered in the following languages: English, Japanese, Chinese (Simplified), Korean, French, German, Spanish, Portuguese (Brazil), Russian, Indonesian (Indonesia), Arabic (Saudi Arabia), Chinese (Traditional), Italian".
  → **Glossary role: the German term is authoritative**, with the English term in brackets on first use in each lesson and on `/glossary`.
- **A German study guide exists**: https://learn.microsoft.com/de-de/credentials/certifications/resources/study-guides/dp-900. Its H1 is "Studienleitfaden für Prüfung DP-900: Datengrundlagen von Microsoft Azure" and its skills date is "Ab dem 21. Juli 2026 gemessene Fähigkeiten", the same revision as the English "Skills measured as of July 21, 2026". The page metadata shows it updated on 2026-12-03, and it carries no machine-translation note.
  - Domain headings and weights:
    - "Wichtige Datenkonzepte beschreiben (25–30 %)"
    - "Identifizieren von Überlegungen zu relationalen Daten in Azure (20–25 %)"
    - "Überlegungen zur Arbeit mit nicht relationalen Daten auf Azure beschreiben (15–20 %)"
    - "Eine Analyse-Workload beschreiben (25–30 %)"
  - Extra time: "Wenn die Prüfung nicht in Ihrer bevorzugten Sprache verfügbar ist, können Sie eine zusätzliche Zeit von 30 Minuten anfordern, um sie abzuschließen." (EN: "If the exam isn't available in your preferred language, you can request an additional 30 minutes …")
- **German course page** exists: "Einführung in Microsoft Azure Data" (DP-900T00-A). The fetch didn't render the learning-path titles, so they still need checking per module page.

## Observations that affect the glossary

The de-de pages look machine-translated and are inconsistent with each other:
- The certification name is translated on its own page ("Microsoft zertifiziert: Grundlagen zu Azure-Daten") but appears differently in the study guide H1 ("Datengrundlagen von Microsoft Azure"), and stays in English in body text ("Sie können Azure Data Fundamentals …").
- The exam is called "Examen DP-900" on the certification page and "Prüfung DP-900" in the study guide.
- Question-type names on the de-de exam-experience page are literal or half-translated: "Heißer Bereich" (hot area), "Buildliste", "Aktiver Bildschirm", "Mark review" (left in English).
- The domain headings mix grammatical forms ("… beschreiben" vs. "Identifizieren von …"; "in Azure" vs. "auf Azure").

Consequences:
- Expect many terms where de-de pages disagree. Those become concerns for Opus, not a verifier's choice.
- The study guide and product UI outrank prose pages. "Prüfung" (study guide) beats "Examen".
- Show the English term alongside the German more generously than planned: in brackets on first use in lessons and in every glossary row. That way a learner can map whatever wording the German exam uses.

## Progress

| Step | State |
|---|---|
| 0 Exam language | done 2026-12-09 |
| 1 Plumbing | part 4 done 2026-12-09: blueprint and service catalog overlays, German MDX meta tests. Part 1 done 2026-12-09: switch, note, /glossary, overlay loader, i18n:check. Part 2 done 2026-12-09: all UI text in `src/i18n/strings/<area>.ts` (learn, quiz, check, cards, sql, sims; about 720 keys, German reviewed by Opus, rulings ui-terms-1…6). Part 3 done 2026-12-09: overlays wired into pages (`src/i18n/content.ts`), German MDX loaders for lessons, guides, walkthroughs, "Nur auf Englisch verfügbar" note |
| 2 Term mining | first pass 2026-12-09: 152 key terms (products, blueprint concepts, exam vocabulary); full mining of content files still to do |
| 3 Term verification | first pass 2026-12-09: 5 Sonnet batches + Terminology Collection lookup by script; 67 concerns |
| 4 Glossary | first version 2026-12-09: `src/content/i18n/de/glossary.json`, 187 entries (153 verified, 34 decided, 0 proposed; +10 exam-outline terms such as Ziel and funktionale Gruppe from `evidence/exam-outline.json`), built by `scripts/i18n/build-glossary-de.py`; rulings in the script and `decisions.jsonl` |
| 5–8 Translation, checks, review, adjudication | pilot done 2026-12-09: objective 2.1 (lesson, 103 questions, 17 flashcards). 5 Sonnet translators, term verification for 7 new terms, 4 Sonnet reviewers (21 concerns, 1 blocker), all adjudicated (decisions pilot-2.1, review-pilot-2.1). Wave w1.1 done 2026-12-09 (lesson, 52 questions, 12 flashcards; 3 Sonnet translators and 1 Sonnet reviewer run one at a time; 0 blockers, 9 concerns, decision review-w1.1). Wave w1.2 done 2026-12-09 (lesson, 51 questions, 14 flashcards; 0 blockers, 40 review concerns, decision review-w1.2). Wave w1.3 done 2026-12-09 (lesson, 34 questions, 10 flashcards; 0 blockers, 35 review concerns, decision review-w1.3). Wave w1.4 done 2026-12-09 (lesson, 51 questions, 13 flashcards; 1 blocker fixed, 11 review concerns, decision review-w1.4). Domain 1 complete. Wave w2.2 done 2026-12-09 (lesson, 51 questions, 10 flashcards; term round terms-w2.2 with 16 terms added to the glossary; 0 blockers, 11 review concerns, decision review-w2.2). Domain 2 complete. Wave w3.1 done 2026-12-09 (lesson, 72 questions, 13 flashcards; term round terms-w3.1 before translation, 2 reviewers; 0 blockers, 25 review concerns, decision review-w3.1). Wave w3.2 done 2026-12-09 (lesson, 48 questions, 10 flashcards; term round terms-w3.2 before translation; 0 blockers, 7 review concerns, decision review-w3.2). Domain 3 complete. Wave w4.1 done 2026-12-09 (lesson, 71 questions, 15 flashcards; term round terms-w4.1; 3 blockers fixed (Genie "plain English"), 21 review concerns, decision review-w4.1). Wave w4.2 done 2026-12-09 (lesson, 47 questions, 10 flashcards; term round terms-w4.2-4.3; 0 blockers, 17 review concerns, Senke and unbefristete Abfrage from the de-de module, decision review-w4.2). Wave w4.3 done 2026-12-10 (lesson, 70 questions, 14 flashcards; 2 reviewers; 0 blockers, 6 review concerns, decision review-w4.3). Domain 4 complete: every lesson, question and flashcard is in German. Wave drills done 2026-12-10 (13 decks, 197 cards; 2 Sonnet translators and 1 Sonnet reviewer, one at a time; 0 blockers, 4 review concerns, decision review-drills). Wave guides done 2026-12-10 (cheat sheet and exam day; 2 Sonnet translators and 1 Sonnet reviewer; 0 blockers, 10 review concerns, de-de credential pages checked for exam terms, decision review-guides). Wave exercises done 2026-12-10 (21 SQL exercises; 1 Sonnet translator, 1 Sonnet reviewer; 0 blockers, 1 review nit, decision review-exercises). SQL playground example buttons are UI strings (sql.pg.example.<id>), German done 2026-12-10. Wave sims done 2026-12-10 (10 simulators; params protection in overlay.ts and a schema test first; 2 Sonnet translators, 1 Sonnet reviewer, 1 gap round; 0 blockers, 20 review concerns, decision review-sims). Wave walkthroughs done 2026-12-10 (6 walkthroughs; 3 Sonnet verifiers checked 240 portal labels on de-de quickstarts, Opus ruled 148 labels in work/walkthroughs/labels-de.json; 3 Sonnet translators, 2 Sonnet reviewers; 0 blockers, 7 review concerns, decisions walkthrough-labels and review-walkthroughs). **All content areas are translated.** |

## Exam UI wording

The exam demo (https://aka.ms/examdemo) exists only in English (Markus, 2026-12-09), and the practice assessment can't be read by fetch. No German exam instruction wording is publicly available, so those entries are `decided` (own wording, "du"), with English alongside where useful.

## Decided questions

- Azure Migrate → Azure Catalyst (Markus, 2026-12-10): English and German follow the rename and keep the old name: "Azure Catalyst (formerly Azure Migrate)" / "Azure Catalyst (früher Azure Migrate)" (2.2-013, 2.2-050, lesson 2.2, glossary).
- German mock exam (Markus, 2026-12-10): draws only from items with a current German version (`translatedOnly()`).

## Next steps (as of 2026-12-10)

0. Translation complete and merged into `main` (fast-forward, deployed to Pages) on 2026-12-10 at Markus's go-ahead. Open: a click-through of one walkthrough in a real German Azure or Fabric portal (labels were verified against de-de docs only).

1. Branch: `german-foundation` was merged into `main` on 2026-12-10. Further German maintenance can happen on `main` like any other change.
2. Plumbing, before the pilot:
   - Done 2026-12-09: blueprint and service catalog in German. `src/i18n/catalog-items.ts` projects domains, groups, bullets, modules and services onto overlay items; `src/content/i18n/de/blueprint.json` (54) and `services.json` (43) hold the German; `useCatalog()` / `catalogFor(lang)` in `src/i18n/catalog.ts` is used wherever titles, bullets, module links or service text are shown, and Learn links go to de-de. Reviewed by a Sonnet reviewer (`concerns/review-catalog.jsonl`, 0 blockers), adjudicated (decisions catalog-1…3, review-catalog).
   - Done 2026-12-09: `src/i18n/mdx.de.test.ts` checks German lessons, guides and walkthroughs against English meta (objectives, link targets, groups, minutes, step count) and the walkthrough steps against the German `###` headings.
   - Done 2026-12-10: the German mock exam draws only from translated items.
   - Done 2026-12-10: sim params. Keys and seed data the sim code matches on are protected (`PROTECTED_KEYS`, conditional `ID_WHEN_STRINGS`), and `src/sims/overlays.de.test.ts` parses each German sim with its schema.
3. Pilot (objective 2.1) done 2026-12-09, awaiting Markus's verdict. What it taught is now binding in `briefs/translator.md` ("Lessons from the pilot") and `briefs/reviewer.md`: rider → Kunde, bike → E-Bike, zero never "null", DELETE "löschen" vs DROP "entfernen", fix grammar around replaced words, no English bracket on the key only. Tooling for the next waves: `node scripts/i18n/wave.ts prepare|lesson|review <wave> …` and `node scripts/i18n/check-overlay.ts <english> <overlay> --all`, and `python3 scripts/i18n/apply-concerns.py <concerns.jsonl> <target> [rejected ids]` to apply accepted review concerns. Done: 1.1, 1.2, 1.3, 1.4 (all of domain 1) and 2.1. Done also: 2.2 (domain 2 complete). Done also: 3.1, 3.2 (domain 3 complete). Done also: 4.1, 4.2, 4.3 (2026-12-10): all 11 objectives' lessons, questions and flashcards are translated. Drills done 2026-12-10. Guides, SQL exercises, playground buttons, sims and walkthroughs done 2026-12-10: every content area is in German.
4. Glossary: the UI rulings in decisions.jsonl (ui-terms-*) feed into full term mining.
5. Later: full term mining over all content files (only the 152 key terms are done).

Note: the Microsoft Terminology Collection (GERMAN.tbx) was only in a temporary folder. Re-download it (see the skill) before the next verification round.
