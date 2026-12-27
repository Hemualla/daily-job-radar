# Private storage and migration

Use a private spreadsheet, including hidden tabs. Anyone with Sheet access may see cached listings and personal data. Hidden columns provide no access control. Keep backups private and never commit spreadsheet exports.

| Area | Ownership and retention |
|---|---|
| Profile, Sources A–C, Contacts, Outreach, Applications | Owner preferences, boards, overrides, projects, saved jobs, stage, follow-up and notes. Setup updates schedule display B2. Refresh updates only source status D–F in these areas. |
| Radar registry, Radar settings | Owner selections and options. Registry column I fills on first read of new rows. |
| Radar jobs | Hidden key and JSON, including bounded history. After 90 days by default, inactive records shed descriptions and contact evidence. FreeHire search records shed text after seven unseen days. Up to 150 compacted per run. Identity history remains. |
| Radar health | Visible status and last evidence, JSON checkpoint in P. Keep row order and data intact. |
| Radar runtime, Scan log | Last 500 runs by default. Runtime retention adjustable. |
| Today, All matches, Overview | Rebuilt views. All matches M stores compact match JSON for compatibility. Keep notes in Applications. |
| Document Properties | Legacy installation stamps, reserved tab IDs, mode, quota estimates and separate test pilot pointer |

Load JSON in blocks of 250, batch contiguous changes in blocks up to 150, extend rows as required and reject storage cells over 45,000 characters before checkpoint advancement. Escape formula-like display strings. Records are serialized as objects. Data flush precedes the checkpoint flush. Google does not provide a cross-tab transaction. Large tables still require a full cache read. Monitor Sheet capacity and runtime before adding employers.

For migration see [installation](INSTALLATION.md). The synthetic fixture covers same-document V2 reruns, custom sources, notes, overrides, tracker stages, follow-ups and skills. The existing result cache supplies earlier first-seen evidence when keys match. Enabled boards awaiting their first successful scan can retain stale legacy matches. A copied document may lack the original document properties. Never fabricate installation stamps or delete tabs to force a migration.
