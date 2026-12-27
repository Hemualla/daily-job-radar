# Phase 1B owner update · supersedes earlier pending one-shot status

User-provided, independently observed result from the private Sheet. On 27 December 2026 at 11:12:32 PM IST the owner-authorized schedulePhaseOne trigger fetched PayPay India with one attempt, HTTP 200, 7,143 bytes and 259 ms through first flush. It wrote Backend Engineer, Senior Backend Engineer and QA (Automation) Engineer. No rerun in Phase 2. This confirms one scheduled fetch and persistent output. Trigger cleanup, long-term reliability, off-session conditions and multi-board performance remain unverified.

# Phase 1B results · 27 December 2026

**Measured.** 18 Node and 10 Python tests passed, zero failures or skips in the final suite. Six new tests cover cohort context, Workable identity/calendar dates, secondary locations, country/date separation, partial SmartRecruiters lists and capacity budgets. A development rerun caught a dropped city-alias count, restored before the final run. All six hosts reachable. [Live verification](PHASE_1B_VERIFICATION.md) and [benchmarks](LIVE_API_BENCHMARKS.md) supersede earlier failures. Google editor still blocked. The private connector timestamp persisted. No new Sheet edits by Codex.

---

## Historical Phase 1 record · superseded where noted

# Verification record · 27 December 2026 · Asia/Kolkata

From the primary checkout, Python 3.12 and Node 24, no installed project packages required.

~~~sh
node --test test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python -m unittest experiments.test_probes
python -m experiments.matching.bench
python experiments/cloud_execution/capacity.py
python experiments/employer_boards/registry.py ../career-ops
~~~

10 original tests passed, 4 baseline limitations reproduced, 4 stubbed one-shot tests passed, 4 Python tests passed. Zero automated failures or skipped tests. Synthetic scope only. See CAREER_OPS_ANALYSIS.md for pinned checkout and independent validator, MATCHING_ENGINE_FEASIBILITY.md and CLOUD_FEASIBILITY.md for measurements versus calculations.

## Network

Only after permission and terms checks run python -m experiments.freehire.search and python -m experiments.employer_boards.check. Seven attempted HTTPS calls failed at proxy CONNECT 403, zero origin responses. 12 search queries and 19 boards skipped. Exact hosts: freehire.me, boards-api.greenhouse.io, api.ashbyhq.com, api.lever.co, api.smartrecruiters.com, apply.workable.com. Automatic review rejected broad egress expansion. The user approved only these six. Published configuration rejected that narrower change. A project owner must allow these in the published environment for a cloud rerun. Do not work around network restrictions.

Direct documentation requests denied at developers.google.com, support.google.com, docs.github.com, developers.cloudflare.com, supabase.com, developers.greenhouse.io, developers.ashbyhq.com, developers.smartrecruiters.com and help.workable.com. Official GitHub source recovered much of the documentation. Portal host list is linked in INDIAN_JOB_PORTALS.md. No permission granted to expand other hosts.

## Private execution experiment

Drive metadata indicated unshared native Sheet. Created only a new Radar P1 storage tab, wrote a four-row connector status record and read it back including UTC timestamp. No existing data changed. No private identifier in source. This verifies storage independently of Apps Script.

Live execution pending. Sheets connector cannot manage script projects or authorize triggers. No authenticated clasp session. No schedules created. With owner authorization, use the browser Apps Script editor in a private test Sheet, add experiments/cloud_execution/Probe.gs as a new file without replacing existing files, and run schedulePhaseOne once. Review current-document, external request and trigger permissions. Do not run setupRadar for this test. No local installation needed. Check Executions and the uniquely named Radar run tab after at least one minute with editor closed. A successful fetch must show HTTP 200 and actual rows. Check retained timestamps, owner identity, attempts, bytes and elapsed time through first flush. A fallback board label is distinguished from company_name. One attempt is an estimate of fetch quota consumption, not an account balance. Compare execution duration in Google. Confirm one-time trigger removed or remove only that test trigger if still present. No automatic retry. Preserve failure records privately. Re-run manually after diagnosis.

Mock checks exercise success, empty result, 503, malformed payload and replay after completed write. Google authorization, off-session firing, effective quotas, long-term persistence and recovery after interrupted writes remain unverified.
