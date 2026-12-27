# Phase 1B · 27 December 2026 IST

**Measured.** All original 24 boards and ten additional existing starter boards responded. Run python -m experiments.employer_boards.check --compare. Additional IDs are enterpret, singlestore, karya, formaaiinc3, gleanwork, addepar1, granica, rearc, oscilar and bidgely-inc. Serial list sample with a 24 MB cap and no detail fan-out. Results include 2,161 rows, 2,094 board-unique postings and 705 India location matches. All five SmartRecruiters pages partial. See [platform measurements](LIVE_API_BENCHMARKS.md) for dates, missing fields and methodology. Current environment needs no further job API network grants.

---

## Historical Phase 1 record · superseded where noted

# Direct boards · 27 December 2026 IST

Run python -m experiments.employer_boards.check after checking permissions. The 24 IDs in check.py sample current Indian-targeted settings and additional registry records across five platforms. India-oriented identifiers guide sampling only. No live hiring evidence available for prioritization. Serial GET, one second spacing, redirects disabled, 12 MB cap, one list page per board, no detail fan-out. Stop a provider after transport failure.

| Platform | Selected | Attempted | Success | Failed | Denial ms |
|---|---:|---|---:|---:|---:|
| Greenhouse | 8 | pay2dc | 0 | 1 | 18 |
| Ashby | 6 | sarvam | 0 | 1 | 11 |
| Lever | 3 | neuron7 | 0 | 1 | 9 |
| SmartRecruiters | 5 | BoschGroup | 0 | 1 | 13 |
| Workable | 2 | mercari-india | 0 | 1 | 9 |

Five CONNECT 403 denials, mean 12 ms to proxy, 19 skipped. No provider response size, service latency, total listings, Indian, internship, entry, date, description, URL or hiring contact rates measurable. No evidence these employers rejected access. No provider retries across a blocked host.

Inspect [GH](https://developers.greenhouse.io/job-board.html), [Ashby](https://developers.ashbyhq.com/docs/public-job-posting-api), [Lever](https://github.com/lever/postings-api), [Smart](https://developers.smartrecruiters.com/docs/posting-api) and [Workable](https://help.workable.com/) before rerun. Only Lever documentation accessible here among these. Workable widget evidenced by upstream adapter, permission pending. Smart first page omits details and may omit URLs. Results count fields received, never infer total board coverage. Exclude creation/edit dates. Distinguish reposts from first publication. Contact regex counts cues only, retains no addresses.
