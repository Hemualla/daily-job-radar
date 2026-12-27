# Phase 2 test report · 27 December 2026 IST

## Reproduction

Node 24, Python 3.12, no installed project packages. From repository root with the pinned Career Ops snapshot adjacent for the final recount, run

~~~sh
node build.cjs
node build.cjs --check
node --test test.cjs tests/*.test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python -m unittest experiments.test_probes
python -m experiments.matching.bench
python experiments/cloud_execution/capacity.py
python experiments/cloud_execution/capacity_1b.py
python experiments/employer_boards/registry.py ../career-ops
~~~

**Offline verified** — 40 Node and 10 Python tests passed. The matching benchmark, both historical models and registry recount completed. Registry results appear in [employer selection](EMPLOYER_REGISTRY.md). The models describe earlier scenarios.

* Existing tests now exercise the page collector. Four reported same-day rows yielded three qualifying publications. A two-page FreeHire fixture retained 101 reported dates and zero confirmed Today rows. No prior role-count assertions were dropped.
* The four audit regressions verify ordinary “Ready to go” text, a 2026-only class with unrelated 2027 text, a mandatory five-year floor alongside zero years and query cleanup. Explicit Go skills, alternative experience and ambiguous graduation remain covered. An initial failure exposed sentence-boundary loss during cleanup. The fix evaluates separated lines.
* Synthetic postings cover all providers, missing fields, date precision, midnight, expiry, matching board and native IDs, canonical links, alternate URLs, conflict review, Workable repeats and formula protection.
* Unchanged replay kept one event. Changed text marked modification, a later publication incremented reposts once, incomplete scans contributed no absence, two complete absences removed the job and return reopened it. Similar new IDs remained review candidates.
* Mocked HTTP covered ETag reuse, pending details, repeated pages, total drift, missing content, cooldown, malformed responses, quota reservation and stale cache. The cell-backed double covered fresh setup, same-document migration, preserved edits, overlap, pause, emergency stop and failure between data and checkpoint flush. Replay upserted one posting. Pilot continuation wrote three then seventeen rows and no trigger. A fixture initially used a future date relative to the host clock. It now uses a relative past timestamp.

## Live public reads

The opt-in command **node tests/live.cjs** uses curl, GET only, 1.1 s spacing, a 30 s timeout and 12 MB bound. Run only when personal FreeHire access and the six public hosts are permitted. It prints aggregate counters. The integration sample used the Phase 2 list adapters during development. Subsequent guard and storage changes were verified offline.

| Sample | HTTP 200 | List rows | India signals | India tech titles | India intern signals | Publication fields | Bytes | Summed fetch ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 pilot boards | 20 | 665 | 319 | 155 | 6 | 595 | 9,384,935 | 13,267 |
| Bosch Group, pages 1–2 | 2 | 200 | 6 | 0 | 0 | 200 | 598,689 | 830 |
| Mercari India widget | 1 | 13 | 13 | 9 | 0 | 13 calendar | 123,960 | 269 |
| FreeHire personal search | 1 | 100 | 100 | 20 | 16 | 0 qualifying | 509,503 | 943 |

24/24 successful HTTP responses and list parsing. [Per-board sample](EMPLOYER_REGISTRY.md). Pilot mean 663 ms, nearest-rank p95 752 ms, maximum 8,369 ms at Acceldata. Wall measurements include curl startup and body read, exclude intentional waits, normalization and all Google operations. Counts are signals before profile filtering or cross-source consolidation. A title keyword alone cannot establish eligibility. Date fields include last publication. No live replay, vacancy closure, application submission, detail endpoint reliability or exact cross-source uniqueness claim.

## Google Apps Script pilot · externally verified owner report

The user ran runRadarPilot and the private Sheet was independently inspected. On 27 December 2026, 11:44:27 PM–11:44:47 PM IST, all 20 employers returned HTTP 200 in 20 requests with zero failures. The list pages contained 665 postings, 319 Indian location signals, 155 Indian technology title signals and six Indian internship signals. Publication fields were present on 595 and absent on 70. Enterpret supplied two internship signals, Karya one, Forma.ai India two and Wayground one.

Downloaded 9,384,935 bytes. Combined API fetch time was 1,482 ms, averaging 74.1 ms per request. Elapsed through the last recorded flush was 18,865 ms. Overall execution log duration was approximately 20 seconds. Additional spend ₹0. This was one isolated aggregate Google run. Sustained scheduling, full discovery storage, detailed pages and larger groups require separate validation. No rerun or private identifiers in Phase 3.
