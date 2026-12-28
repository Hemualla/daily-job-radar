> Historical record. See [current status](PROGRESS.md) and [current platform limits](TECHNICAL_LIMITATIONS.md) for superseding evidence.

# Phase 1B update · 27 December 2026

**Verified.** Official quota pages now accessible. [Current review](PHASE_1B_VERIFICATION.md) supersedes previous Google assumptions including the obsolete grid limit. Google now publishes 20 million cells or 100 MB. Supabase confirms one week inactivity pause. [Updated estimates](PRODUCTION_CAPACITY.md) use the live 34-board sample. No Apps Script timing verified.

---

## Historical Phase 1 record · superseded where noted

# Cloud feasibility · researched 27 December 2026

Evidence grades: **source** means first-party documentation read from upstream repositories on this date. **Provisional** means the published web page was blocked and numbers are planning assumptions pending recheck. No account signup, availability test from India, trial, billing activation or paid provisioning. Unconfirmed eligibility fails the deployment gate. Free plan terms may change.

## Google · provisional quotas

[Consumer quotas](https://developers.google.com/apps-script/guides/services/quotas), [clock triggers](https://developers.google.com/apps-script/guides/triggers/installable), [URL Fetch](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app), [Sheets API limits](https://developers.google.com/workspace/sheets/api/limits), [file limits](https://support.google.com/drive/answer/37603) could not be freshly verified. Recheck before scaling.

* Consumer Google account, built-in SpreadsheetApp, V8 JS, no Python. Plan for 6 min/execution, 90 min trigger runtime, 20,000 URL Fetch calls and 50,000 property reads/writes per user per quota day. 20 triggers/user/script, minimum clock interval one minute. Budget across scripts and rolling resets. Clock times can drift. No guaranteed CPU, heap, exact timing, monthly allocation or uptime assumed.
* Properties about 9 KB/value, 500 KB/store. Save cursors and counters only. Private Sheet about 10 million grid cells including unused rows and columns, 50k characters/cell planning ceiling. Compact old results, never prune application history automatically. Hidden sheets offer no access isolation.
* fetchAll can overlap HTTP calls. Count every request, cap parallelism per host, honor 429 and Retry-After. Assume 50 MB response, 2 KB URL, 100 headers, 8 KB headers. Google controls egress IP and can rewrite User-Agent. No arbitrary header identity or IP guarantee. Check provider policies. Never circumvent a denial. No assertion that an Apps Script request will succeed because a local request does.
* Separate REST Sheets API assumes 300 reads and 300 writes per project per minute, 60 each per user/project per minute, 180 s timeout, backoff on quota errors. Built-in service usage differs. Avoid a separate API project in the default install.
* [Google discovery source](https://github.com/googleapis/google-api-python-client/tree/main/googleapiclient/discovery_cache/documents) script.v1.json and sheets.v4.json read. projects.create can bind a new project via parentId. projects.updateContent clears existing files. Never push onto an unknown project. scripts.run needs an authorized executable deployment, appropriate scopes and compatible Cloud project. No general remote trigger creation via Sheets. [clasp source](https://github.com/google/clasp) documents enabling Apps Script API, OAuth login including --no-localhost, create/clone and push. Default OAuth client retirement warning March 1, 2027. Prefer user-owned OAuth and private cloud credentials if automating later. No clasp session here. Browser-based bound setup avoids local software and API deployment.
* Owner authorizes current document, trigger management and outbound fetch. Trigger runs under creator identity. Revocation, service changes and account inactivity can interrupt runs. Keep last-success timestamps, manual resume, lock and durable per-board progress. No external AI. India-specific account and acceptable-use terms still need confirmation.

## Capacity model · no provider or V8 benchmark

Run python experiments/cloud_execution/capacity.py. Hypothetical incremental design only. Per board one list and 0.25 extra pages/details, 10% retry allowance, rounded up. Batches of three take 1.5 s typical scenario or 4 s slow. Add 0.30 s per board for parsing/filtering, plus 15 s per invocation for startup and batched Sheet writes. Split at 140 work seconds. Reserve 30 of 90 minutes and 4,000 fetches. At most 96 invocations/day (15 min), cap each board at hourly. Completed sweeps/day = floor of minimum of 24, 16,000/calls, 3,600/runtime and 96/slices. Ignores packing losses, varying job counts, per-host pacing and contention. A zero means one complete sweep exceeds a daily budget.

| Companies | Calls/sweep | Typical slices | Typical seconds | Typical sweeps/day | Slow sweeps/day |
|---:|---:|---:|---:|---:|---:|
| 50 | 69 | 1 | 64.5 | 24 | 24 |
| 100 | 138 | 1 | 114 | 24 | 14 |
| 250 | 344 | 2 | 277.5 | 12 | 6 |
| 500 | 688 | 4 | 555 | 6 | 3 |
| 1,000 | 1,375 | 8 | 1,108.5 | 3 | 1 |
| 2,500 | 3,438 | 18 | 2,739 | 1 | 0 |
| 5,000 | 6,876 | 36 | 5,478 | 0 | 0 |

Start with 42 boards hourly (1,008 board checks/day if all run). 50 gives up to 1,200. A board check may return many, repeated or zero listings. New jobs/day cannot be inferred. Current 60 rows and full refresh prevent larger scenarios. Measure p95 elapsed, response bytes, parsed jobs, writes, failed pages and retries over multiple days before expansion.

## Alternatives · first-party source

| Service | Runtime and scheduling | State and operational limits | Gate |
|---|---|---|---|
| GitHub Actions | Python/Node on standard Linux x64 public 4 CPU/16 GB, private 2/8, 14 GB disk, 6 h job. Cron ≥5 min default branch, delays/drops, public schedules disabled after 60 inactive days. | Standard public free, private Free $12 included compute/month shared with other usage, equivalent to 2,000 minutes at $0.006/min if unused elsewhere. 500 MB artifacts, 10 GB cache. Ephemeral runners, secrets, external DB via HTTPS, dynamic IPs. No daily guarantee. | CI only. Terms exclude unrelated hosted workloads and serverless app use. Running the ongoing personal service is outside software delivery. Private overages possible with billing. |
| GitHub Pages | static client JS, no server CPU, Python, database or runtime scheduler | 1 GB site, 100 GB/month soft bandwidth, 10 builds/hour soft, 10 min deploy timeout. Browser CORS, no safe client secrets. | Reject private dashboard and execution. |
| Workers Free + Cron | JS, Python via Pyodide with package constraints. 100k requests/day, 10 ms CPU even cron, 128 MB, 50 subrequests, 6 concurrent connections, 15 min cron wall. Five triggers, minute granularity UTC, changes up to 15 min. | D1 SQLite, 10 DBs, 500 MB each, 5 GB total, 5M rows read/100k written daily, 7 day recovery. HTTP fan-out and JSON CPU are limiting. | Conditional only. Verify signup/card, geographic access, platform terms and CPU first. Avoid paid Workers. |
| Supabase Free + pg_cron + Edge | Postgres schedule every second to yearly, recommended ≤8 concurrent and ≤10 min jobs. Deno JS/TS functions 256 MB, 2 s CPU, 150 s wall. No native Python assumed. | Two projects, 500 MB DB/project, 1 GB storage, 5 GB egress and 500k invocations per billing period. Requires secure policies, secrets and external HTTP. | Free inactivity pause risk (exact threshold unverified), regional signup, card and automation terms pending. Reject as primary. |

No confirmed additional monthly or daily allowance beyond those listed. No assurance of perpetual free access or Indian hosting. Cloudflare and Supabase sources describe ongoing Free plans. Current card, billing, India, trial, inactivity and job aggregation policy checks remain open where unspecified. Reject any billing prompt. No alternate provider established superior.

### Official sources inspected

* GitHub Docs source [terms](https://github.com/github/docs/blob/main/content/site-policy/github-terms/github-terms-for-additional-products-and-features.md), [AUP](https://github.com/github/docs/blob/main/content/site-policy/acceptable-use-policies/github-acceptable-use-policies.md), [billing](https://github.com/github/docs/blob/main/content/billing/concepts/product-billing/github-actions.md), [quota](https://github.com/github/docs/blob/main/data/reusables/billing/actions-included-quotas.md), [runner specs](https://github.com/github/docs/blob/main/data/reusables/actions/supported-github-runners.md), [limits](https://github.com/github/docs/blob/main/content/actions/reference/limits.md), [schedule](https://github.com/github/docs/blob/main/content/actions/reference/workflows-and-actions/events-that-trigger-workflows.md), [Pages](https://github.com/github/docs/blob/main/content/pages/getting-started-with-github-pages/github-pages-limits.md). Avoid excessive automated activity, third-party privacy violations and public private-data logs.
* Cloudflare docs source [limits](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/platform/limits.mdx), [cron](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/configuration/cron-triggers.mdx), [D1](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/d1/platform/limits.mdx), [pricing](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/partials/workers/d1-pricing.mdx).
* Supabase docs source [Edge limits](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/functions/limits.mdx), [Cron](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/cron.mdx), [billing](https://github.com/supabase/supabase/blob/master/apps/docs/content/guides/platform/billing-on-supabase.mdx).
