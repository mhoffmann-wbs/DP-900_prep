# Rulings after the first pass (Opus, 2026-12-09)

The glossary (`src/content/i18n/de/glossary.json`) now has these entries; the checker enforces the bans.

- **rider** (Brightspoke customer) → **Kunde / Kundin**: "Kunde", plural "Kundinnen und Kunden" or "Kundschaft". Use a natural form: "jede Kundin und jeder Kunde", "Kundschaft", or the person's name. Banned: Rider, Riders, Ridern, Ridernummer, Fahrende(n/r), Fahrer(n/s). "rider id" → "Kundennummer". The table and column names (`riders`, `rider_id`) stay English.
- **bike** → **E-Bike** (das), plural **E-Bikes**; "Rad" where that reads better. Not "Bike" alone. Table `bikes` stays.
- **composite key** → "zusammengesetzter Schlüssel (composite key)" on first use in an item or section, then German alone.
- **referential integrity** → "referenzielle Integrität". Not "relationale Integrität".
- **trigger** → "Trigger" (der). Not "Auslöser".
- **constraint** → "Einschränkung (Constraint)" on first use, then "Einschränkung"; compounds "Fremdschlüsseleinschränkung", "CHECK-Einschränkung". Don't use "Constraint" alone.
- **join** → "Verknüpfung (Join)" on first use, then "Verknüpfung"; the SQL keyword JOIN stays.
- **TCL / DQL** → keep English: "TCL (Transaction Control Language)", "DQL (Data Query Language)".
- Your restructured drop-downs (2.1-086, 2.1-087) are accepted.
