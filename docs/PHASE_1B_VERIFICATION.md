# Phase 1B owner update · supersedes earlier pending one-shot status

User-provided, independently observed result from the private Sheet. On 27 December 2026 at 11:12:32 PM IST the owner-authorized schedulePhaseOne trigger fetched PayPay India with one attempt, HTTP 200, 7,143 bytes and 259 ms through first flush. It wrote Backend Engineer, Senior Backend Engineer and QA (Automation) Engineer. No rerun in Phase 2. This confirms one scheduled fetch and persistent output. Trigger cleanup, long-term reliability, off-session conditions and multi-board performance remain unverified.

# Phase 1B verification · 27 December 2026 IST

**Verified.** Clean development/phase-0-1 at 8ddca18 with bd31880 and all prior experiments. Work limited to experimental measurement and documentation. No production, user worksheet or billing changes. See [benchmarks](LIVE_API_BENCHMARKS.md), [coverage](JOB_SOURCE_COVERAGE.md), [prioritization](EMPLOYER_PRIORITIZATION.md) and [capacity](PRODUCTION_CAPACITY.md).

## Reproduction

Use Python 3.12 standard library and Node 24. Run the offline checks in PHASE_1_TEST_RESULTS.md. After checking current terms, run the following from the checkout.

~~~sh
python -m experiments.freehire.search
python -m experiments.freehire.search --full
python -m experiments.employer_boards.check --compare
python experiments/cloud_execution/capacity_1b.py
~~~

The first query in the default mode uses ordinary search, the rest use agent search. The full mode uses agent search throughout. Repeat only if needed. The combined board command reads 34 boards and four FreeHire slices. Current data can change. Only aggregate counters, public board identifiers and timing are printed. Record attempts separately from deduplicated results. The sample omits full-board pagination and independent application link validation.

**Measured.** HTTP 200 from freehire.me, boards-api.greenhouse.io, api.ashbyhq.com, api.lever.co, api.smartrecruiters.com and apply.workable.com. Existing allowlist sufficed for all six. Greenhouse's documentation redirect to docs.greenhouse.io is outside the allowlist. No network bypass attempted. [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api) specifies last publication. [SmartRecruiters](https://developers.smartrecruiters.com/docs/posting-api) describes public postings and authenticated options. [Workable](https://help.workable.com/hc/en-us/articles/115012771647-Using-the-Workable-API-to-create-a-careers-page) describes public account endpoints, not blanket authorization to redistribute widget results. [Lever](https://github.com/lever/postings-api) documents the postings API. Check permissions before ongoing monitoring.

## Owner-only Google experiment

| Check | Status and evidence |
|---|---|
| Private Sheet access | Verified metadata and earlier connector timestamp persisted. No new experiment tab observed at check. |
| Installation and owner authorization | Blocked before sign-in. Browser ERR_TUNNEL_CONNECTION_FAILED at script.google.com. HTTP CONNECT 403 for script.google.com and script.googleapis.com. No clasp login. Sheets connector lacks script management. |
| Trigger creation and scheduled execution | Pending. No schedulePhaseOne invocation observed. |
| Google HTTP status, title and private result rows | Pending. Python pay2dc returned 12 jobs but does not verify Google execution. |
| Timestamp, elapsed time, persistence, trigger expiration | Pending. No scheduled result available. |
| Independence from active Codex | Unsupported by this session. Verify from Google execution history after closing clients. |

For a browser-only owner run follow PHASE_1_TEST_RESULTS.md. Add Probe.gs as a separate file, review project scopes, run schedulePhaseOne once and leave setupRadar untouched. No Mac software required. For cloud editor access allow script.google.com, docs.google.com and accounts.google.com with required Google sign-in assets. For a separate supported API path allow script.googleapis.com and oauth2.googleapis.com plus owner OAuth authorization. Do not share tokens. Only add necessary hosts through published configuration. No script project, schedule or authorization was created by this verification.

## First-party documentation checked 27 December 2026

* [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) confirm 6 min/run, 90 min/day triggers, 20,000 fetches/day, 50,000 property reads/writes/day, 9 KB/value, 500 KB/store, 20 triggers/user/script, 50 MB response per call, 100 headers, 8 KB header size and 2 KB URL. Quotas can change. [Installable clocks](https://developers.google.com/apps-script/guides/triggers/installable) run as creator, minimum minute interval with timing variation. [after](https://developers.google.com/apps-script/reference/script/clock-trigger-builder) specifies a minimum delay. [URL Fetch](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app) supports fetchAll, no guaranteed concurrency assumed.
* [Google file limits](https://support.google.com/drive/answer/37603?hl=en) now list up to 20 million cells or 100 MB. The 50,000-character note concerns Excel conversion. [Sheets API](https://developers.google.com/workspace/sheets/api/limits) lists 300 reads and 300 writes/min/project, 60 each per user/project, no extra charge for exceeding ordinary API limits. Avoid scaled billing and quota upgrades. Native SpreadsheetApp is the proposed path.
* [GitHub terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features) and [AUP](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies) restrict unrelated hosted runner activity. Keep Actions for CI.
* [Workers](https://developers.cloudflare.com/workers/platform/limits/) Free has 100,000 requests/day, 10 ms CPU per cron, 128 MB, 50 subrequests, five cron triggers. [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [limits](https://developers.cloudflare.com/d1/platform/limits/) give 5M reads, 100k written rows/day, 5 GB total, 500 MB per free database.
* [Supabase](https://supabase.com/pricing) Free lists two active projects, inactivity pause after a week, 500 MB database, 5 GB egress, 1 GB storage and 500k function invocations. [Functions](https://supabase.com/docs/guides/functions/limits) list 256 MB, 2 s CPU and 150 s free wall time.
* [FreeHire API](https://freehire.me/docs/api.md) and [terms](https://freehire.me/terms#data-licence) allow documented personal, noncommercial use. Showing results in a product offered to others requires a plan even if free to users. Preserve source rights. No bulk storage, resale or hosted sharing.

**Verified cost this session** ₹0 additional services. No payment instrument, mandate, trial or billing activation. **Estimated production** ₹0 on an existing consumer account within quotas. No end-to-end owner onboarding or future free-tier guarantee. No alternate provider independently cleared all card-free conditions. **Pending** live Google trigger and real resource measurement before production readiness. Stop before Phase 2.
