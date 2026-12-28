> Historical record. See [current status](PROGRESS.md) and [current platform limits](TECHNICAL_LIMITATIONS.md) for superseding evidence.

# Phase 3 · Private onboarding · 28 December 2026 IST

V2.3.0 builds on b778115 and 7427ec9. The owner verified the [Phase 2 Google pilot](PHASE_2_TEST_REPORT.md). This phase adds a private, optional profile and a separate **runOnboardingPilot**. No changes were deployed to private installations. No schedules, applications or email were initiated.

| Layer | Responsibilities |
|---|---|
| Main and Onboarding | Menu entries, document separation, modal entry point |
| onboarding/wizard.html and wizard.js | Eleven steps, progress, editable cards, evidence review, optional file import, draft and version controls |
| onboarding/files.js and parser.js | Browser-local format validation, PDF.js, native ZIP/XML processing and structured heuristics |
| Knowledge, Periods, ProfileModel | Shared term configuration, editable domain suggestions, month unions, review warnings and schema checks |
| ProfileStore and ProfileForm | Document-specific version slots, confirmation, import preview, optional runtime overlay and sheet fallback |
| Scheduler, JobCollector, Matching and Dashboard | Read approved preferences under the existing lock, invalidate changed filter caches, handle excluded keywords and group excess Overview categories within its existing footprint |

The build embeds the browser assets in the generated Apps Script. The shared model is validated on both sides. No remote script, server installation, runtime package manager, AI or new billing is needed. Existing listing collection, board registry, tracking, draft preparation and quota controls remain available. Ranking is unchanged. Preference importance and rich résumé evidence are available for a future authorized phase.

[Wizard guide](ONBOARDING.md) · [Extraction](RESUME_PARSER.md) · [Dictionary](SKILL_DICTIONARY.md) · [Schema](PROFILE_SCHEMA.md) · [Storage](PROFILE_STORAGE.md) · [Migration](PROFILE_MIGRATION.md) · [Privacy](PROFILE_PRIVACY.md) · [Tests](PHASE_3_TEST_REPORT.md)
