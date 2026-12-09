# Brief: term verifier (shared by all verifier batches)

You are finding the **official German wording** Microsoft uses for terms from the DP-900 exam
(Microsoft Azure Data Fundamentals). A literal or "good" translation is worthless. Only what
Microsoft itself writes in German counts. German learners will meet these words in the German
exam and in the German Azure portal.

## Sources, in this order of authority
1. The German study guide: https://learn.microsoft.com/de-de/credentials/certifications/resources/study-guides/dp-900
2. The Microsoft Terminology collection (Microsoft's official, human-curated term base). Look for it at
   https://learn.microsoft.com/en-us/globalization/reference/microsoft-terminology . If a German
   collection can be downloaded or searched without signing in, use it, and record the exact source URL.
3. German product and docs pages (`/de-de/` versions of the URLs given in your batch).
4. German DP-900T00 training modules (each has several units; follow the unit links):
   - https://learn.microsoft.com/de-de/training/modules/explore-core-data-concepts/
   - https://learn.microsoft.com/de-de/training/modules/explore-roles-responsibilities-world-of-data/
   - https://learn.microsoft.com/de-de/training/modules/explore-relational-data-offerings/
   - https://learn.microsoft.com/de-de/training/modules/explore-provision-deploy-relational-database-offerings-azure/
   - https://learn.microsoft.com/de-de/training/modules/explore-provision-deploy-non-relational-data-services-azure/
   - https://learn.microsoft.com/de-de/training/modules/explore-non-relational-data-stores-azure/
   - https://learn.microsoft.com/de-de/training/modules/examine-components-of-modern-data-warehouse/
   - https://learn.microsoft.com/de-de/training/modules/explore-fundamentals-stream-processing/
   - https://learn.microsoft.com/de-de/training/modules/explore-fundamentals-data-visualization/

Don't use other websites, dictionaries or your own knowledge as evidence. You may use your
knowledge to decide **where to look**, never as the answer.

## Known problem
The de-de pages are often machine-translated and inconsistent with each other. Step 0 found
"Examen" next to "Prüfung", the certification name translated three ways, and "Heißer Bereich"
for "hot area". So:
- Record **every** distinct German wording you see for a term, each with its own quote and URL.
- Don't pick a winner when sources disagree. Write a concern.
- If Microsoft keeps the English term (very common for product names), that is a valid finding:
  `rule: "keep-en"`, with a quote showing the English term used inside a German sentence.
  From that sentence, record the grammatical gender it takes (der/die/das), if visible (e.g. "die Azure SQL-Datenbank").
- Watch for hyphenation and compound forms ("Azure SQL-Datenbank" vs. "Azure SQL Database"),
  capitalisation, and whether a product name is translated in prose but kept in English in headings.

## Output (write only your own two files)
1. `translation/de/evidence/<batch>.json`: an array with one object per term:
```json
{ "en": "…", "id": "<service id if given, else kebab-case of en>",
  "findings": [ { "de": "exact wording as written", "url": "…", "quote": "verbatim sentence, max ~30 words", "sourceRank": 1 } ],
  "rule": "official | keep-en | unclear",
  "article": "der|die|das|null", "plural": "…|null",
  "suggested": "the wording you'd suggest if forced, or null",
  "confidence": "high | medium | low",
  "note": "short; e.g. 'heading English, prose German'" }
```
2. `translation/de/concerns/<batch>.jsonl`: one JSON object per line, for every term where the
   sources disagree, no German source was found, or the German looks like a machine-translation
   error:
```json
{"id":"<batch>-<n>","term":"…","type":"term|source","severity":"check|blocker|fyi","variants":["…"],"evidence":[{"url":"…","quote":"…"}],"reason":"…","agent":"verifier-<batch>"}
```

Use `ensure_ascii`-free UTF-8 (write ä, ö, ü, ß directly). Create the folders if needed.
Final reply to the orchestrator: only the counts (terms, high/medium/low confidence, concerns)
and anything surprising, in at most 10 lines. Don't paste the evidence.
