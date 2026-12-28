# Phase 3C · implementation and evidence

28 December 2026 IST · [Implementation](https://github.com/Hemualla/daily-job-radar/commit/729c5b93064e64cb1c3a37808327632b70d9e3dd) from b93e720. Only an isolated pilot. [Owner verification procedure](PHASE_3C_DEPLOYMENT.md). No Google deployment or private resource access during development.

## What changed

- RES-01 and RES-03. [Browser controller](../multi/ui.js) and [responsive layout](../multi/page.html) support selection, drop, paste and serial processing with per-item states, checkpoints, cancellation and retry. Upload and review are combined with the progress and domain steps. The old wizard remains available in the menu.
- RES-04 through RES-07. [Shared model](../multi/model.js) reuses the existing parser and vocabulary. Each version keeps original text, editable field values, excerpts, confidence and proposed domains separately. A suggested domain needs two distinct signals. Early lines receive three points per term, others two. These are heuristics. A user can lock corrections and add aliases. The classifier can abstain.
- Confirmed current versions of active documents feed the master. Facts are grouped by field and context, including degree, project name or employer. Overlaps are flagged without adding durations. Decisions include pick one, keep all, correct, reject and defer. Changes to source evidence reset decisions for re-review. Unresolved groups are excluded. Preferences and manual additions are separate. No job matching or writes to the existing application tracker.
- RES-02 and RES-08. [Server](../multi/store.gs) uses private Sheet snapshots, revision checks, optional file-scoped originals and a non-destructive conversion of single-pilot slots. [Build](../multi/build.cjs) keeps both earlier bundles byte-identical. The multi updater requires an explicit compatible manifest and refuses old pilot code.

## Evidence

The offline run passed **61 Node tests, 10 Python probe tests and 15 deployment tests**. The original Chromium suite passed on all three artifacts. The new Chromium flow used the generated HTML and actual server JavaScript with simulated Sheets, locks, Drive and RPC. A fresh GitHub build also passed. Matching benchmarks, capacity models and the external registry recount completed. Public job probes were excluded.

The [synthetic generator and browser assertions](../tests/browser_library.py) cover backend PDF, analytics DOCX table, cloud TXT, two-column engineering PDF, hybrid ML/backend DOCX, graduate TXT and internship PDF. A mobile TXT is the eighth file. Checks include changed filename, original byte comparison, archive, restore, replacement, comparison, correction, master confirmation, deferred conflicts, saved preferences, reopening, checkpoint reselect, mixed failure, retry, cancellation, deletion and 390 px and 920 px layouts. The [server tests](../tests/library.test.cjs) cover failed flush, concurrent revision, missing grants, shared permissions, quota ceiling, checksum, migration recovery, stale migration, aliases, overlaps, unsafe restore and unrelated cells.

### Extraction evaluation

These are expected-value hits on small synthetic examples. The first seven share templates. The additional challenge varied labels and included a suffix CGPA and Polars. It informed fixes, so it is no longer an independent holdout. Counts cannot estimate real-world accuracy or full precision.

| Field family | First seven | Additional challenge | Interpretation |
|---|---|---|---|
| Skills | 27/27 | 5/5 | QA initially missed. Added the alias and Polars vocabulary. |
| Education | 28/28 | 3/3 | Corrected suffix CGPA handling. |
| Projects | 14/14 | 2/2 | Name and measurable outcome only |
| Experience | 21/21 | 3/3 | Organization, start and end, including separate internship |
| Contact | 14/14 | 3/3 | Name and email in batch, city, email and GitHub in challenge |
| Domains | 8 expected labels found among 12 suggestions | 0/1 | Four extra labels included related legacy categories. The sparse challenge did not meet the Data Engineering threshold. |
| Conflicts | 5/5 tested signal families after adding the eighth | Separate overlap test | Email, graduation year, CGPA, project outcome and overlapping dates flagged. No claim about false alarms. |

A representative local run took **1,485 ms** for seven files with 22 simulated calls including opening, seven checkpoint writes, seven managed uploads and seven commits. Text extraction took 336, 12, 1, 337, 10, 1 and 284 ms in fixture order. Originals were 1,668, 746, 271, 1,663, 754, 320 and 1,673 bytes. Serialized library length was 36,258 UTF-16 units including 28,104 for facts. Chromium reported roughly 39.7 MB JS heap after the batch, neither a peak nor an isolated delta. Reload after eight files and confirmation took 176 ms. The retry test reprocessed an invalid file and preserved committed records. These measurements exclude real Google latency and quota behavior.

### Known limits and pending verification

- No live Drive, Google consent, modal sandbox, worker, persistence, rollback or migration test. Verify the active manifest, returned Drive permission fields, media download and checksum. Missing or ambiguous access must fail closed. Use owner-managed originals if necessary.
- Reopening interrupted work requires reselecting local files. Cancellation operates at stage boundaries. A write already in progress can finish. Only checkpointed items survive a browser exit. The full library is serialized per save. A 3,000,000-character internal ceiling and Google payload or execution limits constrain scale. The test documents are tiny.
- No OCR or password unlocking. Layouts, dates, grouped education and competing facts may be ambiguous. Excerpts are bounded. Review original text. Replacing a file creates a new version. Correcting extracted metadata edits the current version. There is no automatic merge of master-only facts into individual résumés.
- Migration supports the isolated pilot schema 1 only. The previous wizard stays independently writable. Changes are not synchronized. No automatic migration from production. Private export contains text and facts but no original bytes. A restored copy requires owner-retained files and reconfirmation. Drive and Sheet operations cannot be committed atomically.
- Desktop Sheets is the intended host. Narrow layout checks do not establish support for custom menus or modal dialogs in the Google Sheets mobile app.

## Synthetic screenshots

[Welcome](screens/start.png) · [Library](screens/library.png) · [Version review](screens/review.png) · [Conflict decisions](screens/conflicts.png) · [Narrow layout](screens/narrow.png)
