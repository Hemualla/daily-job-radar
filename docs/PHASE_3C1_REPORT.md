# Phase 3C.1 · résumé analysis and consolidated review

28 December 2026 IST · [baseline](https://github.com/Hemualla/daily-job-radar/commit/58131a4c2c268e3aaa8f8c32b74c39931615fb25) · [implementation](https://github.com/Hemualla/daily-job-radar/commit/4a263a50e80a2d7b670350f8f28845c7875ce85c) · [upgrade and recovery](PHASE_3C1_UPGRADE.md)

## Observations and diagnosis

The [owner report](PROGRESS.md) concerns the prior live pilot. Seven versions were imported and a draft saved at revision 14. No private résumé, Sheet or live Google resource was inspected during 3C.1. The exact wording behind the observed failures is unknown.

Code inspection showed that Phase 3C counted two independent dictionary terms, added a small first-line bonus and copied every matching domain into the selected list. It had limited cloud and security vocabulary, overlapping labels, no filename checks, no cross-document background adjustment and no role-specific evidence weighting. This explains how a role could be missed while generic combinations produced secondary labels. Only individually confirmed versions entered the master, so the initial master could be empty.

## Implementation

- [Analysis](../multi/analysis.js) normalizes role hints, ranks title, summary, work, project, certification and skill evidence, limits frequency bonuses, discounts common skills and groups legacy aliases. It separates primary, at most two strong secondaries, optional related roles and insufficient evidence. Supporting lines and counterevidence are inspectable. The scores are heuristics. Unsupported filenames can prompt review but cannot establish a role.
- [Five-step UI](../multi/views.js) and [controller](../multi/ui.js) provide selection, editable tags, optional bulk domain decisions, exception review, comparison matrix, grouped preferences and final approval. Edits can turn an approved master back into a draft. Drafts save on supported edits after an idle delay and on navigation. Wait for saved status before closing. Opening is read-only.
- [Model](../multi/model.js) previews selected active versions and retains each source ID. Low-confidence fields, overlapping timelines, conflicting values and same-version duplicates require decisions. Repeated values across files appear once. Changing contributing values or versions defers stale decisions. Master approval covers only listed facts. Individual source extraction and manual corrections remain independent.
- The [multi build](../multi/build.cjs) adjusts PDF column handling for spanning text, Word table rows and header normalization. Import also handles additional bullets, common spacing errors, wrapped lines and repeated contact headers. Existing text is kept for review. The original phase 3B pilot and full application bundles are unchanged.
- [Server](../multi/store.gs) checks the revision under lock, validates and reads back private backups before reanalysis, and links only byte-matched originals with optional Drive consent. Synthetic tests exercised a prior schema 2 draft at revision 14. Reanalysis updates suggestions and unlocked classifications only. A master remains a snapshot of its previously confirmed evidence.

## Results and limitations

The offline run passed 69 Node tests, 10 Python probe tests and 15 deployment tests. The legacy Chromium flow passed against all three generated artifacts. The [library browser test](../tests/browser_library.py) used actual generated HTML and server JavaScript with Google service doubles. It exercised mixed formats, seven and eight documents, domain corrections, source previews, subset approval, empty selection, conflict handling, draft recovery, replacement, archive and 390 px and 920 px widths. A separate simulated transaction used the exact 3C source from Git and verified manifest preservation and byte-identical source rollback. No live Google test was performed.

| Measure | Observed result |
|---|---|
| Seven development variants sharing candidate history | 7/7 expected primary domains. These are development fixtures. |
| [Held-out synthetic snippets](../tests/evaluation.test.cjs) | **35/40 primary correct (87.5%)**, below the 90% target. Three abstentions and two wrong primaries. |
| Strong secondary labels | 3/3 precision and 3/6 recall. Six cases had an explicit secondary label. |
| Extra recommendations | Five labels outside the expected sets including lower-ranked possibilities and the two wrong primaries. Unlabelled related suggestions may still be reasonable. |
| Exact field values | 34/34 precision, 34/35 recall on the labelled keys in four separate text snippets. No layout or OCR accuracy inference. |
| Conflict detection | 5/5 seeded families flagged in the browser suite (year, grade, email, project outcome and overlap). No population false-positive estimate. |
| Preservation | Seven records retained their IDs, facts, original flags and confirmation state. The locked override survived. Missing text was skipped. Interrupted apply, stale revision, idempotent retry and restore passed. |
| Timing | Representative local seven-file browser run 1,638 ms and 22 simulated calls. Reload 227 ms. Seven stored-text proposals took 48 ms in Node. No Google network timing. |

The classifier was evaluated separately after development. The holdout was not used to tune classification. It includes short, explicit role cues and a limited number of hybrid examples. Cybersecurity, Cloud Engineering and Software Engineering each had an unresolved case. Two mixed Machine Learning and Full Stack cases ranked Backend first. The older mixed-format browser fixture retained 6 of 8 literal expected labels. The general graduate and QA variants now returned General graduate technical roles and Automation Testing. The 40-case result is not a prediction for the owner's documents. A passing test suite does not establish the accuracy goal.

Classification and field grouping still rely on English phrase and section patterns. Projects with substantially renamed titles may not align. Same-name projects can require review. The comparison matrix preserves differing descriptions. Scans, protected files, unusual layouts, abbreviation ambiguity and incomplete stored text can require correction or targeted upload. The 3 MB input and library snapshot limits remain. Trigger execution, OAuth grants, modal operation, actual Drive attachment, backup recovery and live upgrade remain unverified for this release. Phase 3D and matching were not implemented.

## Chromium screenshots · synthetic data

[Import](screens31/start.png) · [Seven résumés](screens31/seven.png) · [Reanalysis](screens31/analysis.png) · [Individual editor](screens31/review.png) · [Candidate review](screens31/conflicts.png) · [Preferences](screens31/preferences.png) · [Final confirmation](screens31/confirm.png) · [Narrow view](screens31/narrow.png)
