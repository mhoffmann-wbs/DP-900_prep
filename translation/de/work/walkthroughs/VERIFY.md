# Verify the German portal labels used in the walkthroughs

The walkthroughs (`src/content/walkthroughs/<id>.mdx`) tell learners which buttons, tabs, fields, menus and
settings to click in the Azure portal, the Fabric portal or Power BI. In the German walkthrough each label is
written as **German label** (English label), so learners find it whatever language their portal uses.
The German label must be Microsoft's exact German UI wording, never our own translation.

`labels.json` lists every bold span per walkthrough. Many are not UI labels but emphasis or concepts
("Azure SQL Database is PaaS.", "ELT"): skip those (the glossary covers concepts). Also skip product names
and data the learner types (`57`, `Bicycle rentals`, `Count of ride_id`): they stay as they are.

For each real UI label:
1. Open the de-de version of the walkthrough's cited pages (its `links` in `meta`: swap `/en-us/` for `/de-de/`).
   Microsoft's localised quickstarts quote the German portal labels, usually in bold. Then other de-de
   quickstarts for the same portal screen if needed (search learn.microsoft.com de-de).
2. Record the exact German label with a verbatim quote and the URL.
3. If the de-de page keeps the label in English (common in Fabric docs), record that, with the quote:
   it means the German UI may also show English, and the walkthrough will keep the English label.
4. If you find nothing, record `"de": null` with `"note": "not found"`. Never guess.
5. Conflicts between pages: record all findings; don't pick.

Also note the `## Before you start` / `## Steps` texts that name a UI element without bold (for example
"the Overview page", "Storage browser", "Data Explorer"), if you see them.

Output: `translation/de/evidence/walkthrough-ui-<id>.json`, one file per walkthrough, a JSON array of
`{ "en": "<label as in labels.json>", "findings": [ { "de": "…", "url": "…", "quote": "…", "sourceRank": 3 } ], "note": "…" }`.
Write only your own output files.
