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
| 1 Plumbing | part 1 done 2026-12-09: switch, note, /glossary, overlay loader, i18n:check. Part 2 done 2026-12-09: all UI text in `src/i18n/strings/<area>.ts` (learn, quiz, check, cards, sql, sims; about 720 keys, German reviewed by Opus, rulings ui-terms-1…6). Part 3 done 2026-12-09: overlays wired into pages (`src/i18n/content.ts`), German MDX loaders for lessons, guides, walkthroughs, "Nur auf Englisch verfügbar" note |
| 2 Term mining | first pass 2026-12-09: 152 key terms (products, blueprint concepts, exam vocabulary); full mining of content files still to do |
| 3 Term verification | first pass 2026-12-09: 5 Sonnet batches + Terminology Collection lookup by script; 67 concerns |
| 4 Glossary | first version 2026-12-09: `src/content/i18n/de/glossary.json`, 187 entries (153 verified, 34 decided, 0 proposed; +10 exam-outline terms such as Ziel and funktionale Gruppe from `evidence/exam-outline.json`), built by `scripts/i18n/build-glossary-de.py`; rulings in the script and `decisions.jsonl` |
| 5–8 Translation, checks, review, adjudication | not started |

## Exam UI wording

The exam demo (https://aka.ms/examdemo) exists only in English (Markus, 2026-12-09), and the practice assessment can't be read by fetch. No German exam instruction wording is publicly available, so those entries are `decided` (own wording, "du"), with English alongside where useful.

## Next steps (as of 2026-12-09)

1. Branch: decided (Markus, 2026-12-09). All German work stays on `german-foundation` and is merged into `main` in one go once the translation is complete.
2. Still plumbing, before the pilot:
   - Blueprint and service catalog in German: domain, group and bullet titles (from the de-de study guide, decision 4) and service one-liners are TypeScript, not overlay files. Needs a `src/content/i18n/de/blueprint.json` + `services.json` overlay and a lookup used wherever titles are shown.
   - Tests for German MDX files: same `meta` ids, objectives, links and step count as English (walkthrough steps are stored by index); `i18n:check` already checks sections and SQL.
   - German mock exam: decide whether it draws only from translated items (skill says yes) once enough exist; today it mixes, with the English-only note.
   - Sim overlays translate `params` text too: check each sim's template for strings the model compares before translating a sim.
3. Pilot translation of one objective (lesson + questions + flashcards) with Sonnet translator + separate Sonnet reviewer, Opus adjudication; judge quality before scaling.
4. Glossary: the UI rulings in decisions.jsonl (ui-terms-*) feed into full term mining.
5. Later: full term mining over all content files (only the 152 key terms are done).

Note: the Microsoft Terminology Collection (GERMAN.tbx) was only in a temporary folder. Re-download it (see the skill) before the next verification round.
