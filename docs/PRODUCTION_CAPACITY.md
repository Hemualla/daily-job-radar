# Phase 3 evidence update · 28 December 2026 IST

The owner reported a [successful isolated 20-board Google run](PHASE_2_TEST_REPORT.md) with 1,482 ms combined fetch and 18,865 ms through the last recorded flush. The older scenarios below remain estimates. A list-only run does not establish daily runtime or storage capacity.

---

# Production capacity · 27 December 2026

**Measured Python input.** 34/34 list reads, mean 306 ms, p95 752 ms, mean 552,469 bytes, max 3.74 MB. Five partial boards. Zero failures in one window does not establish long-term reliability. Python transport and JSON decoding are not Google timing measurements.

**Verified limits.** Consumer [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) give 6 min/execution, 90 trigger min and 20,000 fetches per user per quota day. Reserve 30 min and 4,000 calls for other scripts and variability. Reset is 24 hours after first request. Keep work slices around 140 seconds plus 15 seconds overhead. Current source table holds 60 rows including optional entries.

**Estimated scenario.** Run python experiments/cloud_execution/capacity_1b.py. Budget 1.25 requests per board including page/detail allowance, multiplied by 1.10 for retries and rounded up. Price each batch of three (or each serial request) at 1.6 seconds, twice Python p95 rounded up to a tenth. Add 0.5 seconds per board for parsing, identity, eligibility, skill scoring and contact inspection, 15 seconds per slice for startup and batched writes. Assume even work splitting, at most 96 slices/day and hourly per board. No measured Apps Script concurrency, parsing or write rate. A heavy board can exceed these assumptions. Process in small batches and discard text after classification. Payload column estimates list pages only.

| Boards | List MB | Calls/sweep | Slices | Batch seconds/sweep | Batch sweeps/day | Serial sweeps/day | Batch calls/day | Batch min/day |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 50 | 27.6 | 69 | 1 | 76.8 | 24 | 23 | 1,656 | 30.7 |
| 100 | 55.2 | 138 | 1 | 138.6 | 24 | 11 | 3,312 | 55.4 |
| 250 | 138.1 | 344 | 3 | 354 | 10 | 4 | 3,440 | 59.0 |
| 500 | 276.2 | 688 | 5 | 693 | 5 | 2 | 3,440 | 57.8 |
| 1,000 | 552.5 | 1,375 | 9 | 1,369.4 | 2 | 1 | 2,750 | 45.6 |
| 2,500 | 1,381.2 | 3,438 | 23 | 3,428.6 | 1 | 0 | 3,438 | 57.1 |
| 5,000 | 2,762.3 | 6,875 | 45 | 6,842.2 | 0 | 0 | — | — |

**Estimated bounds, not deployment targets.** One work slice fits 113 boards batched or 51 serially. One daily sweep fits 2,626 batched or 1,200 serially in this model. Five thousand would need multi-day rotation. Larger sizes require a future incremental collector, per-host pacing, dedupe and checkpoints. No verified maximum in Google.

**Recommendation.** First verify one shot. Then pilot 20 supported employers hourly, up to 480 board checks, 672 estimated calls and 16.4–27.9 trigger minutes/day under the stated scenarios. Rotate the lower-yield group every four hours if elapsed time grows. Measure actual bytes, percentiles, detailed requests, partial pages, write duration and unique relevant jobs for a week before 34–50. No daily unique job forecast from a single snapshot.
