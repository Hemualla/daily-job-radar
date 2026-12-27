# Scheduling and quotas

No trigger on installation. The owner can later start one installable hourlyRadar trigger at intervals of 1, 2, 4, 6, 8 or 12 hours. Restart after changing cadence. Use a single trigger owner. The script removes only that owner's hourlyRadar timers. A document lock rejects overlaps. Pause disables timed checks and permits manual scans. Emergency stop blocks both and signals in-flight collection to stop at safe boundaries. It cannot cancel an HTTP request or undo a committed write.

| Priority | Default target | Rationale |
|---|---:|---|
| A | 1 hour | Four boards with junior technology signals |
| B | 4 hours | Sixteen boards with observed India technology hiring |
| C | 12 hours | Other starters and ordinary exploration |
| D | 24 hours | Newly selected imports and low frequency checks |

Frequency is earliest eligibility. Trigger drift, errors and work limits can delay checks. Sort eligible employers by oldest attempt with a 30-minute penalty per priority step. New boards get a first turn. Partial pages rotate. Manual scans may revisit healthy boards early but respect failure delays. Cooldowns, elapsed time and remaining estimated calls constrain each run.

[Verified consumer limits](PRODUCTION_CAPACITY.md) were 6 min/execution, 90 min/day triggered runtime and 20,000 URL Fetch calls per user per quota day. Check [Google quotas](https://developers.google.com/apps-script/guides/services/quotas) before rollout. This document reserves at most 16,000 calls and 60 trigger minutes over a local 24-hour accounting period. Each timed scan prebooks six minutes and up to 45 calls. Completed runs settle actual requests and measured time through logging. Hard stops retain reservations. Manual scans count calls. This estimate cannot see other projects, accounts, quota reset boundaries or exact headroom.

Default 20 page attempts, 10 details and 45 total calls per invocation. No new request after 140 seconds. Skip dashboard if collection exceeds 210 seconds. One provider request start per second within a run. Runtime rows include elapsed time before log flush, list plus detail calls, details, pages, errors, estimated data reads/writes and usage. UI estimates use fixed allowances and exclude many formatting and metadata calls. No guaranteed deadline for a slow Google operation.

At target cadence 4 × 24 + 16 × 6 = 192 single-page list calls/day. Add up to 240 detail calls at 24 runs, subject to the per-run and daily limits. At 60 seconds per invocation the scenario consumes 24 trigger minutes/day. All estimates require measurement. The Phase 1B batch model assumed different transport and scheduling.
