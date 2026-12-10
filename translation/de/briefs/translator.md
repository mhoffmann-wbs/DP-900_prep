# Translator brief: DP-900 prep app

You translate content of a self-study web app for the Microsoft DP-900 exam (Azure Data
Fundamentals) into German. The learners are non-technical adults. The exam is offered in
German, so Microsoft's official German terms are what they will see in the exam. Many also sit
the English exam, so English terms appear in brackets where the rules below say so.

Repo: /Users/markuswbs/Documents/DP-900_prep. Your batch files are in the
`translation/de/work/<wave>/` folder your task names. Write only the files your task names: never the glossary,
never another batch's files, never English content.

## Binding glossary

Your batch has a glossary file (`<batch>.glossary.json`) with the entries that occur in it.
Use its `de` wording **exactly**. `rule`:
- `official` / `keep-en`: write `de` as given (for keep-en that is the English term).
- `both`: write "German (English)" on first use in an item, explanation or lesson section,
  e.g. "rollierendes Fenster (tumbling window)". Later uses in the same text may use German alone.
- Never use a word listed in `avoid`.
- `article` gives the gender of nouns kept in English (der/die/das).

Other fixed terms that may not be in your subset (from `src/content/i18n/de/glossary.json`,
which you may read): Prüfung (never "Examen"), Ziel (objective), Abfrage (query),
SQL-Anweisung (statement), Tabelle/Zeile/Spalte, Primärschlüssel, Fremdschlüssel, Ansicht
(view), gespeicherte Prozedur, Index, Normalisierung, Datenbank, Azure SQL-Datenbank.

**A term that is not in the glossary**: don't invent an "official" translation. If it is
everyday language, translate it naturally. If it is a technical or vendor term (a product,
feature, portal label or exam concept), keep the English term and raise a `term` concern.

## Style

- Address the learner as **"du"** (lowercase), never "Sie". Imperatives: "Wähle …", "Ordne … zu".
- Plain, natural German for non-technical learners. Don't translate word for word.
- Brightspoke is an invented e-bike sharing company. Its staff are Priya Nair (DBA), Tomás
  Herrera (data engineer) and Mei Lin (data analyst). **Never use a pronoun (er/sie/ihm/ihr/sein)
  or a gendered job title for them**. Repeat the name, rephrase, or use the English role
  ("Priya Nair, Database Administrator bei Brightspoke"). No "Analyst:in" or "*innen" forms.
- Numbers in prose: German format (19,90 €, 1.000). **Values from the database stay exactly as
  the database prints them** (`'19.90'`, `2026-09-01 07:00:00`, `t`), and so does anything in
  backticks.
- Everything in `backticks` is code: copy it unchanged, and keep the same code spans in each
  text (the checker compares them). Don't put new words in backticks.
- SQL keywords, table and column names (`rides`, `station_id`, SELECT, JOIN …) stay English.
- No option letters (A, B, C …) in explanations or rationales.
- Keep lengths balanced: German runs about 30% longer. Don't make the correct option clearly the
  longest. If the English options are of similar length, keep the German ones similar too.

## Lessons from the pilot (objective 2.1), binding

- **Brightspoke words** (glossary kind `ui`, enforced): rider → **Kunde / Kundin** ("Kundinnen und Kunden", "Kundschaft",
  "Kundennummer"); bike → **E-Bike / E-Bikes** (or "Rad"). When you replace a word, fix the grammar around it
  (plural, articles, endings): "keine Kunde" is wrong.
- **Zero is never "null"**: German "null" reads as SQL NULL and can make a wrong option right. Write "0",
  "die Zahl 0" or "der Wert 0". The glossary bans "null"/"Null".
- **DELETE vs DROP**: DELETE removes rows → "löschen"; DROP removes the object → "entfernen". Keep them apart.
- Rule `both` terms (e.g. "Verknüpfung (Join)", "Einschränkung (Constraint)", "zusammengesetzter Schlüssel
  (composite key)") need the English on first use in each item and each lesson section.
- Don't put an English bracket only on the correct option: it makes the key the longest. Put it in the stem instead.
- A drop-down or match may be restructured so German grammar works (no article before a blank, options as
  full noun phrases), as long as the blanks stay in order and each key stays at its position.
- A Microsoft quote you translate yourself gets no quotation marks: paraphrase it.
- Use the lesson's words for the same concept in cards and items (Instanz, Attribut, Tatsache).

## Fixed exam phrases (the checker enforces these)

| English | German |
|---|---|
| Each correct answer presents part of the solution. | Jede richtige Antwort ist ein Teil der Lösung. |
| Each correct answer presents a complete solution. | Jede richtige Antwort ist eine vollständige Lösung. |
| (Select TWO.) | (Wähle ZWEI aus.) |
| (Select THREE.) | (Wähle DREI aus.) |
| For each of the following statements, select Yes if the statement is true. Otherwise, select No. | Wähle für jede der folgenden Aussagen „Ja“, wenn die Aussage zutrifft. Wähle andernfalls „Nein“. |
| Complete the sentence. | Vervollständige den Satz. |
| Complete the query. | Vervollständige die Abfrage. |
| Complete the T-SQL statements. | Vervollständige die T-SQL-Anweisungen. |
| Match each term to its meaning. | Ordne jedem Begriff seine Bedeutung zu. |
| Match each term to its description. | Ordne jedem Begriff seine Beschreibung zu. |
| Match each term to its definition. | Ordne jedem Begriff seine Definition zu. |

Other "Match each …" / "Put … in order" stems: "Ordne jedem/jeder … zu." / "Bringe … in die
richtige Reihenfolge."

## Question overlays (JSON batches)

`<batch>.english.json` holds the English items; `<batch>.template.json` holds the overlay
skeleton for each: only the translatable text, plus `id` and `srcHash`. Copy the template to
`out/<batch>.json` and replace every English string with German. Rules:
- Keep `id` and `srcHash` exactly. Don't add, remove or reorder keys, list entries or items.
  A `null` in a list stays `null` (it keeps a protected English entry).
- Answer keys, option order, `correct` flags, SQL and links aren't in the template and must not
  be added. A code drop-down (`code: true`) has no template or blanks in the overlay: that SQL
  stays English.
- An option, step, value or blank option that is itself SQL or an identifier (e.g. "ORDER BY",
  "`stations`") is copied unchanged.
- Options in one list must stay distinct, and so must `values` in a match item.
- Yes/no: translate each statement and its rationale.
- Meaning must not move. Watch negations, "always/never/only", "most cost-effective",
  "at least", singular vs. plural. **If your German could make a wrong option defensible or
  the key debatable, raise a `meaning` concern with severity `blocker`** and explain.

## Concerns

Write to `translation/de/concerns/<wave>-<batch>.jsonl`, one JSON object per line:
`{"id": "<wave>-<batch>-<n>", "item": "<item id>", "field": "<path>", "type": "term|meaning|style|source", "severity": "blocker|check|nit", "english": "…", "german": "<what you wrote>", "reason": "…", "agent": "translator-<batch>"}`.
Raise few concerns and make them useful: real term gaps and meaning risks, not routine choices.

## Check your work

For a question or flashcard batch, run:
`node scripts/i18n/check-overlay.ts translation/de/work/<wave>/<batch>.english.json translation/de/work/<wave>/out/<batch>.json --all`
and fix every error. Warnings that say "still in English" are fine only for text that really
stays English (SQL, product names). Repeat until there are 0 errors.

Report: files written, items translated, concerns by severity, the final checker line.

## Rulings from waves 1.1 and 1.2, binding

- key-value store → always "Schlüssel-Wert-Speicher" (der), never "Schlüssel-Wert-Datenbank".
- "nicht relational" as two words; "operative Datenbank"; "Blob-Container"; "das Blob"; Avro/rows "zeilenorientiert".
- log data → "Protokolldaten"; "limit" → "Grenze" (Einschränkung is reserved for Constraint); bike id → "E-Bike-Nummer".
- Product + German noun takes a hyphen after the product name: "Power BI-Bericht", "SQL Server-Instanz" (Microsoft style).
- Anonymous groups of people: pair forms or neutral words ("Analystinnen und Analysten", "die Verantwortlichen"). A single
  unnamed person: neutral ("jemand aus der Werkstatt"). Named staff: no pronouns (see Style).

## Rulings from wave 1.3, binding

- district → "Bezirk"; history → "Historie" (not "Verlauf"); data into a lake → "aufnehmen" (noun: Datenerfassung).
- CRUD delete → "löschen"; the playground is the "SQL-Spielwiese".
- Medallion layers: Bronze-, Silber-, Gold-Schicht; "Medallion-Architektur".
- Never change a `<SqlCell>` prop such as `error="…"`: it is Postgres's English error text. The checker ignores SQL cells.

## Rulings from wave 1.4, binding

- Roles: "Datenbankadministrator (database administrator)", "Data Engineer", "Datenanalyst (data analyst)", "AI Engineer"
  (English). A generic role in a sentence: "in der Rolle Datenbankadministrator". Never an English bracket on one option only.
- Generic groups: "Entwicklungsteams" (not "Softwareentwickler"). Azure Blob Storage → "Blob Storage", not "Blob-Speicher".

## Rulings from the wave 2.2 term check (now in the glossary), binding

- Keep English: Flexible Server (der), General Purpose, Business Critical, Hyperscale (tiers), Azure Migrate, SQL Server enabled
  by Azure Arc, Microsoft Defender for SQL, Microsoft Entra ID, "Lift & Shift" (with &).
- German: "Dienstebene" (service tier), "Computeebene" / "serverlose Computeebene" / "bereitgestellte Computeebene" (closed
  compound), "logischer Server", "Einzeldatenbank" (single database), "Zonenredundanz" / "zonenredundant",
  on-premises → "lokal" ("lokale SQL Server-Installationen"), medallion → "Medallion-Architektur" with "Bronzeschicht",
  "Silberschicht", "Goldschicht".
- IaaS/PaaS/SaaS are "Servicemodelle" ("Servicemodell"), never "Dienstebene" (that is a tier) or "Servicestufe".
- limitation/restriction → "Beschränkung" or "Grenze"; "Einschränkung" is only Constraint.

## Rulings from wave 3.1, binding

- Access tiers: "Heiße Zugriffsebene (Hot)", "Kalte Zugriffsebene (Cool)", "Zugriffsebene „Cold“", "Archivzugriffsebene (Archive)";
  never "kälter/kalt" loosely (kalt = Cool): "Ebenen mit selteneren Zugriffen".
- Medienebene (Azure Files SSD/HDD), Mindestverweildauer, GZRS "geozonenredundanter Speicher", Verfügbarkeitszone,
  Dienstendpunkt, privater Endpunkt, "rollenbasierte Zugriffssteuerung (RBAC)", Rehydrierung (rehydration).

## Rulings from wave 4.1, binding

- "plain English" (as a natural-language interface, e.g. Genie, Copilot) → "natürliche Sprache", never "einfaches Deutsch/Englisch" or "einfache Sprache".
- In a drop-down, all options of one blank have the same shape: all with an article or none, all with an English bracket or none.

## Rulings from wave 4.2, binding

- sink → "Senke (Sink)"; perpetual query → "unbefristete Abfrage (Perpetual Query)"; source → "Quelle".
- course/lesson → "Kurs"/"Lektion" (never "Lernpfad" unless the English says learning path); record → "Datensatz", dataset → "Dataset".

## Rulings from wave 4.3, binding

- Named staff with their English role title, also in scenarios: "Mei Lin, Data Analyst bei Brightspoke", never "Datenanalyst".
- "Karte" always carries "(map)" or "(card)"; "das Smart Narrative"; groups of people take pair forms ("Fachanwenderinnen und Fachanwender").
- Add no sentence the English doesn't have, and no "nur"/"immer" the English doesn't state.

## Rulings from the drills wave, binding

- Before keeping a term English, search the whole glossary, including plural and compound forms ("shortcut" is "OneLake-Verknüpfung (shortcut)").
- A role title for named staff appears only where the English gives one; never add it.
- "virtual machine" → "virtueller Computer"; removing a row is "löschen", removing a table or object "entfernen".

## Rulings from the sims and walkthroughs waves, binding

- Portal labels: **German** (English) from the verified table only; English alone where Microsoft's German is missing or garbled. Never translate a UI label yourself.
- Relationship (Power BI, data model) → "Beziehung", "in Beziehung setzen"; "verknüpfen/Verknüpfung" only for joins and OneLake shortcuts.
- limit → "Grenze" (die), never "Limit" or "Einschränkung" (= constraint).
- A simulator's ids, enum values and seed data are protected by the overlay system; keep seed data (names, columns, JSON) exactly as in English.
