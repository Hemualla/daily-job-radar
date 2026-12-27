# Phase 2 · discovery engine · 27 December 2026 IST

Branch `development/phase-2-job-engine` builds on `667b344`, including `bd31880`, `8ddca18` and `a6ef271`. The owner subsequently completed the [20-employer Google pilot](PHASE_2_TEST_REPORT.md) in approximately 20 seconds. No deployment, continuous schedule or Phase 3 work. The one-shot Phase 1B owner result is recorded in [verification](PHASE_1B_VERIFICATION.md).

## Execution path

The spreadsheet-bound V8 project runs on Google. Once the owner installs a trigger, its execution needs no computer or Codex session. Sheets stores private evidence and editable settings. Document Properties stores installation and budget state. GitHub carries the code. No AI API, external worker, Gmail service, billing, payment method or paid plan is required.

| Modules in apps_script | Responsibility |
|---|---|
| Main, Config, Utilities | Menu, legacy installation stamps, defaults, private profile parsing, safe display and IST |
| EmployerRegistry, SourceManager | [Pilot and selective imports](EMPLOYER_REGISTRY.md), board validation and page contracts |
| Greenhouse, Ashby, Lever, SmartRecruiters, Workable, FreeHire | [Six provider contracts](SOURCE_ADAPTERS.md) |
| Transport, Scheduler | [Request limits and scheduling](SCHEDULER.md), [failures and recovery](ERROR_RECOVERY.md), statistics |
| JobCollector, JobNormalizer | [Page collection](INCREMENTAL_COLLECTION.md), [schema and dates](JOB_DATA_SCHEMA.md) |
| Identity, History | [Canonical projection](DUPLICATE_DETECTION.md) and [lifecycle](REPOST_DETECTION.md) |
| Storage, Results | [Batched persistence](STORAGE_ARCHITECTURE.md), stale labels and result projection |
| Matching, Dashboard, Outreach | Existing rules and views, tracker, verified overrides and manual drafts |
| Pilot | Isolated first-page aggregate measurements |

The old collector coupled short-lived result rows to scan progress. That could lose unmatched history and partial-page state. This version replaces that path, retains the Sheet interface and moves the existing UI and profile logic into modules. Each normalized posting has a durable key even if it fails personal filters. FreeHire is minimized to profile-group candidates. A dashboard failure can be repaired by rendering persisted records again.

The authoritative sources are the modules. Run `node build.cjs` then `node build.cjs --check`. The dependency-free builder sorts modules, rejects duplicate top-level declarations, parses the bundle and checks the committed version byte for byte. Install only [Code.gs](../Code.gs). See [tests and evidence](PHASE_2_TEST_REPORT.md), [installation](INSTALLATION.md) and [known limits](KNOWN_LIMITATIONS.md).
