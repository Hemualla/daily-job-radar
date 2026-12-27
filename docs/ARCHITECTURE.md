# Phase 1B recommendation · 27 December 2026

**Estimated.** Keep architecture A with a smaller 20-employer pilot after Google trigger verification. Plan hourly scans, owner-controlled private storage and source-specific backoff. Direct-first with optional personal FreeHire only. SmartRecruiters needs detail and paging validation. Never promote mixed FreeHire posted_at as guaranteed original publication. [Capacity](PRODUCTION_CAPACITY.md) and [verification](PHASE_1B_VERIFICATION.md) supersede the initial workload assumptions. No production change.

---

## Historical Phase 1 record · superseded where noted

# Production choice · feasibility only · 27 December 2026

Judgment scores 1–5, weighted sum divided by 5. Weights in header, hard requirements override rank. No production rollout approved.

| Candidate | ₹0 20 | Card-free 15 | Reliable 15 | Capacity 15 | Scale 10 | Match 10 | Install 5 | Privacy 5 | Maintain 5 | /100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A Apps Script + Sheets |5|5|4|3|2|3|5|4|5|80|
| B Python runner + Sheets |2|1|3|5|4|5|2|3|2|60|
| C scheduler + processor + DB + Sheets |3|2|3|4|4|4|1|2|2|60|
| D Workers Cron + D1 |4|3|4|2|4|2|2|3|3|63|
| E Supabase Cron + Edge + Postgres |4|3|2|4|3|4|2|3|3|65|
| A reduced hourly rotation |5|5|4|2|2|3|5|4|5|77|

Recommend A for a consumer-account pilot subject to verification of current quotas and authorization. The existing private Sheet works for storage. Owner installs reviewed JS from a GitHub release in a fresh private bound project. Use the native clock, public permitted ATS reads, local eligibility evidence and weighted matching. Persist compact board status and application history in private tabs, cursors in document properties. Present mobile-readable tables and manual drafts. Share source and empty instructions only, one independent installation per person. No personal Mac dependency.

Future recovery design: lock, read next eligible source, record completeness and timestamp, upsert by stable ID, checkpoint only after flush, back off failures, retain stale rows with labels, never close on partial scans. Track quota usage and last success separately from attempted scans. Use hourly priority boards and rotate slow sources. These changes are recommendations.

**Operational fallback** within A is a smaller direct allowlist and staggered scans with private Sheets. It handles capacity pressure, not a Google outage. **Independent contingency** D only after no-card, policy, privacy and realistic CPU checks. No second provider currently clears all gates. B lacks a verified permitted card-free scheduled Python host. Actions excluded by terms. C adds multiple credentials and failure points. D has 10 ms CPU pressure. E risks inactivity and additional private database administration. Pages cannot schedule or secure private state.
