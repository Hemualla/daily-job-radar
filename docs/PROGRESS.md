# Project status · 28 December 2026 IST

**Active handoff: Phase 3B.1, documentation only.** Repository [Hemualla/daily-job-radar](https://github.com/Hemualla/daily-job-radar), branch development/phase-3b-deployment. [072b701](https://github.com/Hemualla/daily-job-radar/commit/072b701faf4f1f3caab614b09b4be8c169d804f0) is the last verified release baseline. Documentation commits move the branch tip without changing Google HEAD. Do not redeploy for a documentation change.

## Evidence by boundary

| Stage | Established | Still open |
|---|---|---|
| 0–1B | [Audits and scheduled fetch](PHASE_1B_VERIFICATION.md), [34-board sample](LIVE_API_BENCHMARKS.md) | Sustained operation |
| 2 · b778115 / 7427ec9 | [Owner pilot](PHASE_2_TEST_REPORT.md) succeeded on 20 employers, 665 raw postings in about 20 seconds | Full storage and recurring load |
| 3 · 385fa38 / d39d900 | [Single-résumé onboarding](PHASE_3_IMPLEMENTATION.md), [browser and storage simulations](PHASE_3_TEST_REPORT.md) | Real extraction quality, correction and persistence |
| 3B · e67123e / ba83b2a / 072b701 | [Isolated package](PHASE_3B_DEPLOYMENT.md), [updater](AUTOMATED_DEPLOYMENT.md), [test evidence](PHASE_3B_TEST_REPORT.md) and owner report below | Live rollback, broader acceptance and production readiness |
| 3B.1 | [Master roadmap](MASTER_ROADMAP.md), [checklist](FEATURE_CHECKLIST.md), architecture review and [next specification](NEXT_PHASE.md) | Explicit authorization before starting 3C |

## Owner-reported Google evidence · BASE-05 and BASE-06

The owner created the Google Cloud project, enabled the Apps Script API, configured OAuth consent, created the Desktop client, authenticated and verified the private script target. The deployment utility ran successfully. The owner reported a backup of existing source, deployment from GitHub, creation and verification of **Google script version 1**, and connection of the pilot spreadsheet.

Direct dialog launch from the Apps Script editor produced an execution-context error. Launch from the bound spreadsheet succeeded. Use **Job Radar pilot → Open or resume onboarding** in the Sheet. This establishes that the dialog opened. Google script version 1 says nothing about saved profile versions. Codex did not independently access the private project or inspect a receipt during this review.

The installed pilot accepts one résumé. Extraction accuracy, persistence after reopening, multi-résumé behavior and production readiness remain unverified. No approval for production, schedules, Phase 3C or Phase 4 follows from this report. Preserve the private pilot. Earlier pending statements describe their original test windows. [Prior handoffs](https://github.com/Hemualla/daily-job-radar/blob/072b701faf4f1f3caab614b09b4be8c169d804f0/docs/PROGRESS.md) remain in Git history.

## Phase 3B.1 validation

Both generated artifacts passed check mode. The offline run passed 54 Node, 10 Python probe and 14 deployment tests, plus Chromium on both bundles with a simulated Google bridge. Matching benchmarks, both capacity models and the external registry recount completed. The recount reproduced 60,225 board URLs and 17,793 additional candidates under the historical filter. No live job requests, private Google operations or trigger changes were part of these tests.

The [62 grouped requirements](FEATURE_CHECKLIST.md) cover the 285 listed feature details across 3C–15, with additional policy and baseline rows. The [technical review](TECHNICAL_LIMITATIONS.md) separates published ceilings from estimates. Review the [source strategy](SOURCE_COVERAGE_STRATEGY.md), [data model](DATA_MODEL.md) and [security boundaries](SECURITY_AND_PRIVACY.md) before approving new access.
