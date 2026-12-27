# Private installation · V2.2

## Isolated pilot first

1. Create a **new blank private** [Google Sheet](https://sheets.new). Use a separate document from production and the old one-shot experiment.
2. Open Extensions → Apps Script. Copy the raw [generated Code.gs](../Code.gs) into the default script, replacing the stub. Keep one copy only. Save with V8 enabled.
3. Select **runRadarPilot** and Run. Review the project and Google consent screen. The bound project uses current spreadsheet read/write, external HTTPS requests, Sheet UI and trigger management for future scheduler controls. Google can request project-wide scopes even for a manual function. No Gmail, billing or payment setup.
4. Inspect the new Pilot tab. Expect one row per attempted employer with board, counts, publication field coverage, elapsed milliseconds, bytes, status, errors, calls and cumulative invocation time through the latest flush. The final timing cell can be blank after interruption. Add the last elapsed value from each invocation for an approximate combined duration. Check Executions for complete invocation durations.
5. Rerun **runRadarPilot** in the same test document to continue after a time or quota stop. Leave the tab order and rows intact. Completed or failed attempts remain recorded. For a fresh measurement use another blank test Sheet. Review HTTP errors, timings, data quality and permissions before any rollout.

The pilot requests first list pages only, writes aggregate results and creates no trigger. It rejects installed radar documents and nonempty initial workbooks. Do not run setupRadar in the test document.

## Future owner-authorized installation

Use a separate blank private Sheet with the same single script. Run **setupRadar** once. Reload. Setup leaves schedules paused and initiates no scan. Review Profile including sample skills, Outreach, Contacts and Sources. Change Radar settings B2 to pilot to restrict enabled starter boards. Fresh installs select only the twenty pilot boards. FreeHire needs separate explicit consent. Check group and board URLs before the first **refreshRadar**.

| Radar settings | Default | Allowed |
|---|---|---|
| B2 group | all | all, pilot, other, sources or custom group |
| B3 personal FreeHire | unchecked | checkbox plus source selection |
| B4 retain closed days | 90 | 1–3650 |
| B5 pages per run | 20 | 1–50 |
| B6 schedule hours | 1 | 1, 2, 4, 6, 8, 12 |
| B7 retain runtime rows | 500 | 1–5000 |

Use **checkRadarHealth** and **radarStats**. Compare All matches with a manual source check. Only after separate authorization use **startRadar**. Inspect Executions and the next runtime row. **pauseRadar** allows manual checks. **resumeRadar** starts the schedule again. **stopRadar** blocks both. Run pauseRadar to restore manual-only operation. Do not enable schedules for the pilot.

## Existing installations

Back up the spreadsheet, script and trigger settings privately. Pause prior checks. Keep the original bound document, installation properties, custom boards and tab names. Move any personal work out of generated result cells. Keep Radar jobs, Radar registry, Radar health, Radar settings and Radar runtime names free before upgrading. Older installations also require empty Profile row 31 and available Outreach, Contacts, Overview, Applications and Scan log names if those features were never installed. Keep N–V clear on pre-outreach result tabs.

After deployment approval replace the script in place, run setupRadar and check existing tabs, application notes, due dates, overrides and board switches before refresh. New auxiliary entries can fill unused Sources slots on older versions. Select pilot before testing an installation with many existing enabled boards. Restore the backup if ownership stamps or expected tabs are missing. Roll back with schedules paused. See [recovery](ERROR_RECOVERY.md). No existing installation was modified during development.
