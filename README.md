# Daily Job Radar V2

## Phase 3C.1 · review exceptions together

[Implementation and evaluation](docs/PHASE_3C1_REPORT.md) · [Safe upgrade](docs/PHASE_3C1_UPGRADE.md) · [Seven-document preview](docs/screens31/seven.png)

Import files, select versions, review the consolidated candidate record, set preferences and confirm once. Inspect supporting text and compare versions before deciding. The owner reports seven imported records in the earlier pilot. This upgrade was tested with synthetic data only. Preserve the existing draft and use the separate upgrade instructions after approval.

## Phase 3C · earlier isolated résumé library

[Implementation and screenshots](docs/PHASE_3C_REPORT.md) · [Owner verification](docs/PHASE_3C_DEPLOYMENT.md) · [Multi pilot](deployment/multi/Code.gs)

The separate library accepts multiple PDF, DOCX and UTF-8 TXT files, keeps per-version evidence and builds a reviewed master profile. Rebuild with `node multi/build.cjs` after the Phase 3B pilot build. The owner subsequently reported initial live testing of Phase 3C. Keep the existing Google version 1 pilot intact.

## Project records

[Master roadmap](docs/MASTER_ROADMAP.md) · [Progress and owner evidence](docs/PROGRESS.md) · [Requirements](docs/PRODUCT_REQUIREMENTS.md) · [Feature checklist](docs/FEATURE_CHECKLIST.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING_STRATEGY.md)

The owner verified deployment of the isolated single-résumé pilot as Google script version 1. Open **Job Radar pilot → Open or resume onboarding** from the bound spreadsheet. Direct editor launch produced a context error. Extraction accuracy and profile persistence still need evidence. See [current handoff](docs/NEXT_PHASE.md).

For a fresh isolated test see the [pilot guide](docs/PHASE_3B_DEPLOYMENT.md). The pilot omits discovery and scheduling. Use the [approved updater](docs/AUTOMATED_DEPLOYMENT.md) for authorized releases. Keep the existing pilot intact.

## Full application · separate installation

A personal job-search assistant for Google Sheets. It checks public feeds on demand or on an owner-enabled schedule in Google Apps Script, groups jobs by domain, highlights eligibility and prepares emails for manual review. Your computer can be off. It never submits an application, reads Gmail or sends messages.

## Phase 3 · V2.3.0

The [full bundle](Code.gs) has a separate [installation guide](docs/INSTALLATION.md). Its production behavior is unverified.

The [eleven-step wizard](docs/ONBOARDING.md) reads text PDFs, DOCX, UTF-8 TXT or pasted text in your browser. Review extracted evidence, correct dates, select domains and confirm a version. No OCR or password support. Files are limited to 3 MB. Profiles are private to the spreadsheet and its users. Keep a separate installation for every person.

[Phase 3 architecture](docs/PHASE_3_IMPLEMENTATION.md) · [Test report](docs/PHASE_3_TEST_REPORT.md) · [Privacy](docs/PROFILE_PRIVACY.md) · [Migration](docs/PROFILE_MIGRATION.md) · [Limitations](docs/KNOWN_LIMITATIONS.md)

The owner verified the [Phase 2 Google pilot](docs/PHASE_2_TEST_REPORT.md) across 20 employers in approximately 20 seconds. [Discovery architecture](docs/PHASE_2_IMPLEMENTATION.md). Sustained capacity and production deployment remain pending.

## Future installation in a separate private document

1. On desktop, open [a new private Google Sheet](https://sheets.new). Choose **Extensions → Apps Script**.
2. Use the [approved full release procedure](docs/AUTOMATED_DEPLOYMENT.md) on its own private target.
3. In the function dropdown, select **setupRadar** and click **Run**. Review the permissions for this spreadsheet, scheduled triggers, the dialog and external job feeds. Only authorize code you trust. No card, API token or paid service is required.
4. When setup finishes, reload the Sheet. Open **Job Radar → Get started**. The verified profile overlay is optional. Legacy skill import updates only the legacy skill list and disables outreach claims.
5. In **Profile**, edit location, exclusions, batch, experience and enabled domains. Defaults are examples for Indian graduates. Set B31 to No to review clear mismatches instead of hiding them.
6. In **Outreach**, fill your name, introduction, portfolio and one true project example per domain. Enable B5 only after verifying your skills. Select **Job Radar → Refresh now**.
7. Check **Overview**, **Sources** and **Scan log**. Setup leaves schedules paused. Check **System health** and **Runtime statistics**. Only after deployment approval, use **Start or resume checks**. Use **Pause checks** for manual operation or **Emergency stop** to block both modes.

Back up existing installations and follow the [migration guide](docs/INSTALLATION.md) before changing the bound script. Keep populated spreadsheets, hidden columns and contact records private.

## Daily use

- **Today** uses publication dates in India time. Ashby may report a repost. **All matches** also includes undated jobs. Lever creation dates and edit timestamps alone do not qualify as published today. Check the actual posting before applying.
- **Select a result row → Job Radar → Copy email for selected job**. Check the contact evidence, follow instructions and paste the fields into Gmail yourself. On mobile use columns R, T and U. Attach your résumé yourself if appropriate.
- **Contacts** accepts a sourced public hiring address for a job or a general inbox for a board. The scanner checks posting text only. It cannot reliably discover the original poster, search private databases or guarantee deliverability. Published instructions against direct email suppress drafts when detected.
- **Track selected job** saves a link once in **Applications**. Update stage, follow-up date and notes there. The overview counts due dates on refresh. There are no automatic reminders. Result rows are replaced every scan. The tracker persists.
- **Relevance** is a sorting aid. Points come from title (20), matched share of detected skills (30), overlap with your domain project (15), experience (15), graduation wording (10), location (5) and early-career title (5). Uncertain signals can receive partial credit. Review flags cap the score at 49. Skills to check may be optional. The score does not predict hiring.

## Sources and limits

Fresh installs select 20 of 42 starter boards. Use the [registry](docs/EMPLOYER_REGISTRY.md) for additional groups and validated imports. Edit Sources rows 2–61 with a company and its public board URL. Supported patterns include:

- https://job-boards.greenhouse.io/pay2dc
- https://jobs.ashbyhq.com/sarvam
- https://jobs.lever.co/acceldata
- https://careers.smartrecruiters.com/BoschGroup
- https://apply.workable.com/mercari-india

The optional **FreeHire India** row is disabled and requires a second opt-in in Radar settings B3. Before enabling it, check [FreeHire's personal-use terms](https://freehire.me/docs/api.md). Do not distribute its feed in a product. No recruiter lookup or API key is used. Only fixed search parameters go to FreeHire. Your profile stays in the bound script and Sheet.

[Source adapters](docs/SOURCE_ADAPTERS.md) distinguish publication, calendar, reported, creation and modification dates. Cached records stay out of Today. [Duplicate checks](docs/DUPLICATE_DETECTION.md) retain uncertain matches. [History](docs/REPOST_DETECTION.md) distinguishes edits, repost signals and two complete absences. For empty views check Profile, Radar settings, Sources and [Radar health](docs/ERROR_RECOVERY.md).

The [scheduler](docs/SCHEDULER.md) defaults to 20 page attempts, 10 shared details and 45 calls per execution. A private Sheet and document properties store progress. Quotas and provider availability vary. No billing, paid AI or application automation.

## Development

Edit apps_script modules and onboarding assets. Run the offline suite with Node 24 and Python 3.12.

~~~sh
node build.cjs
node build.cjs --check
node --test test.cjs tests/*.test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python -m unittest experiments.test_probes
~~~

[Separate opt-in discovery integration checks](docs/PHASE_2_TEST_REPORT.md). See [rights and credits](docs/LICENSING.md) before sharing.

See [onboarding browser checks](docs/PHASE_3_TEST_REPORT.md) for additional local verification.

## Credits

PDF.js 4.10.38 © 2024 Mozilla Foundation, [Apache 2.0](onboarding/vendor/PDFJS-LICENSE).

Employer registry by the [Career Ops contributors](https://github.com/career-ops-hq/career-ops/tree/main/employers), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected PayPay India and Pippin Technologies India board records were reduced to names and board identifiers. Preserve attribution when sharing. The filtering and drafting logic is implemented independently. [FreeHire](https://github.com/strelov1/freehire) provides the optional search endpoint. Job descriptions belong to their respective providers.
