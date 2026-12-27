# Employer selection and expansion

Pinned [Career Ops registry](https://github.com/career-ops-hq/career-ops/tree/e2c8bee414edf3adcf7c384d7b56a07305937f51/employers) by the career-ops contributors, database maker Santiago Fernández de Valderrama, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selection reduces public metadata to names and board details. Preserve [contribution credits and notices](LICENSING.md). No upstream code or registry dump included.

The Phase 2 recount reproduced 60,225 board URLs, 58,491 normalized names, 17,830 syntactic candidates under the earlier four-platform filter, 37 starter overlaps and 17,793 extra boards. No country tags established India hiring. Adding Workable support does not change the historical filter.

## Configure

Sources rows 2–61 retain the 42 direct starters and one optional personal row on fresh setup. Existing custom rows take precedence. Radar registry adds 1,000 slots in rows 2–1001. Fill On, employer, public board URL, optional priority A–D, interval 1–720 hours, group, provenance and region. Date added fills on scan. Radar health joins by platform and slug and shows scan times, failures, next eligibility, cursor and counts for Indian locations, internships, graduate and technology titles. Region is metadata. Only supported endpoint families are fetched.

For one reviewed upstream record choose Job Radar → Import selected employer. Paste a single JSON board record from the pinned snapshot. Review rights first. Only community, web-index and ats-directory records with US/default hosting and matching public URL, platform and exact slug qualify. Imports start disabled at D, 24 hours, group selected. Verify upstream provenance manually. Contributor and inbox fields are omitted. Manual rows need no source changes. Duplicate active board IDs or normalized employers produce an issue. Keep a single active row per employer. Choose all, pilot, other, sources or an exact custom group in Radar settings B2. Group selection never enables an unchecked row.

## Selection evidence

The four A boards supplied Phase 1B junior technology signals. B favors measured India technology activity on complete lists across platforms, including smaller payloads for comparison. The table uses the Phase 1B title counter and the independent Phase 2 list run. The counters differ slightly. Signals do not establish eligibility.

| Employer | Key | Priority | Prior India tech | New India tech | New jobs | Fetch ms |
|---|---|---|---:|---:|---:|---:|
| Enterpret | gh:enterpret | A | 4 | 5 | 16 | 405 |
| Karya | gh:karya | A | 8 | 8 | 35 | 437 |
| Forma.ai India | gh:formaaiinc3 | A | 1 | 1 | 2 | 157 |
| Wayground | lv:Wayground | A | 1 | 1 | 9 | 752 |
| Sigmoid | gh:sigmoid | B | 16 | 18 | 47 | 329 |
| Addepar | gh:addepar1 | B | 12 | 14 | 106 | 323 |
| Sarvam | as:sarvam | B | 15 | 24 | 47 | 219 |
| Meraki Labs | as:Meraki-Labs | B | 9 | 9 | 20 | 265 |
| Acceldata | lv:acceldata | B | 13 | 13 | 41 | 8369 |
| Neuron 7 | lv:neuron7 | B | 8 | 9 | 19 | 396 |
| PayPay India | gh:pay2dc | B | 5 | 6 | 12 | 187 |
| DoorDash India | gh:doordashindia | B | 5 | 5 | 16 | 207 |
| InMobi | gh:inmobi | B | 5 | 5 | 55 | 178 |
| Glean | gh:gleanwork | B | 6 | 9 | 111 | 227 |
| SingleStore | gh:singlestore | B | 3 | 3 | 29 | 186 |
| AiPrise | as:aiprise | B | 6 | 6 | 16 | 105 |
| Ema | as:ema | B | 6 | 8 | 37 | 183 |
| Bolna AI | as:bolna | B | 6 | 6 | 11 | 84 |
| Oscilar | as:oscilar | B | 2 | 2 | 20 | 141 |
| Bidgely | as:bidgely-inc | B | 2 | 3 | 16 | 117 |

## Expansion gates

At the default 20 pages per run the theoretical minimum for a single-page sweep is 1, 3, 5, 13, 25 or 50 runs at 20, 50, 100, 250, 500 or 1,000 boards respectively. Pagination, cooldowns, quota stops and A repeats increase these figures. At one run per hour 500 and 1,000 require multi-day rotation even in the ideal case.

Measure a week of authorized 20-board runs first. At 50 add small B and C boards in groups. At 100 compare coverage and backlog by priority. At 250 measure storage reads, rendering and hard-stop recovery. At 500 test separate low-frequency cohorts before increasing volume. At 1,000 require a new memory and storage benchmark and partitioning if the full cache no longer fits. Revert to the previous group if queues grow, errors persist or estimated budgets approach limits. No stage activates automatically.
