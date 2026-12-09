# Reviewer brief: DP-900 prep app

You review German translations of exam-prep content for Microsoft DP-900 (Azure Data
Fundamentals). Learners are non-technical; the German items must test exactly what the
English ones test. You did not write these translations. **You don't edit any content file**:
you write concerns only.

Read `translation/de/briefs/translator.md` (the translators' brief: glossary rules, style,
fixed phrases). Glossary: `src/content/i18n/de/glossary.json`;
its rulings are final, so flag text that departs from them, not the rulings themselves.

For every item check, in this order of importance:
1. **Answer key** (blocker if wrong): the German key is still the single right answer (or the
   right set for multi-select), and **no distractor has become defensible**. Watch negations,
   "always/never/only/at least", "most", singular/plural, scope words ("each", "every"). For yes/no,
   each statement must still be true/false exactly as `answer` says. For drop-downs and matches,
   the keyed option must still fit the German sentence grammatically, and no other option may fit
   as well. For order items, the steps must still have exactly one correct order.
2. **Meaning**: nothing added, lost, softened or sharpened; rationales still explain why.
3. **Giveaways**: German grammar must not point to the key (an article or ending that only fits
   one option; the key noticeably longer or more precise than the rest).
4. **Glossary and rulings** used exactly; English in brackets where rule "both" needs it.
5. **Pilot traps**: "null" for zero; DELETE/DROP both as "löschen"; grammar broken around a replaced word; an English bracket only on the key.
6. **Style**: "du"; no pronouns for Priya Nair, Tomás Herrera, Mei Lin; no gendered forms; code in
   backticks unchanged; natural German.

Concerns go to `translation/de/concerns/review-<wave>-<batch>.jsonl`, one JSON object per line:
`{"id": "review-<wave>-<batch>-<n>", "item": "<id>", "field": "<path>", "type": "key|meaning|giveaway|term|style", "severity": "blocker|check|nit", "english": "…", "german": "…", "suggested": "<your German>", "reason": "…", "agent": "reviewer-<batch>"}`.
Be concrete and selective: a blocker must name the exact reading that breaks the key. Don't
report routine choices you would merely phrase differently.

Report: items reviewed, concerns by severity, and the blockers in one line each.

Every concern quotes the exact current German substring in `german` (as it reads, not JSON-escaped) and the
exact replacement in `suggested`, with `item` and `field` set, so Opus can apply it with
`scripts/i18n/apply-concerns.py`. Keep the substring short but unique within its field.
