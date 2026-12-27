# Live API benchmarks · 27 December 2026, Asia/Kolkata

**Measured.** Cloud Python 3.12, serial GET, no key, no redirects, 1 s spacing per probe process, 30 s timeout, 24 MB response guard. The two independent experiments briefly overlapped on different hosts. Client milliseconds include transport, body read and JSON decoding, exclude sleep and classification. Byte counts are response bodies. Proxy caching and upstream lag are unknown. Availability describes this window only. No raw payloads or contacts written to the repository.

## Request accounting

| Purpose | FreeHire GETs | Direct GETs |
|---|---:|---:|
| Schema and connectivity | 1 | 5 |
| Check company slugs | 4 | 0 |
| Mixed preview/full search | 16 | 0 |
| All-agent search and cohort review | 16 | 0 |
| All-agent repeat with stricter cohort counter | 16 | 0 |
| Board benchmark | 0 | 34 |
| Matched query | 4 | 0 |
| Workable date inspection | 0 | 1 |
| Recheck matched IDs, subsecond precision and calendar dates | 4 | 6 |
| **Total HTTP 200** | **61** | **46** |

Zero failed job requests. No client DNS error, proxy refusal, origin 403, 401, 404, 429 or invalid JSON observed on these six hosts. Documentation and Google editor attempts are separate. Mean over all probes 700 ms FreeHire, 351 ms direct. The main samples below exclude exploratory and repeat traffic. Do not add repeated listings together.

## FreeHire

| Run | Requests | Rows | Distinct public slugs | Mean ms | Body bytes | Mean bytes |
|---|---:|---:|---:|---:|---:|---:|
| Mixed | 16 | 800 | 530 | 743 | 4,311,251 | 269,453 |
| Agent full | 16 | 800 | 530 | 677 | 4,582,273 | 286,392 |
| Agent repeat | 16 | 800 | 530 | 883 | 4,582,273 | 286,392 |

**Measured on agent repeat.** 270 repeats across searches (33.75%). All 800 rows had IN in countries. All 150 rows requested with internship filter had structured internship status. Zero ignored parameter/value reports. Data engineering and machine learning returned two 50-row pages each at offsets 0 and 50 with no within-query repeated IDs. Other searches sampled first pages only. Query terms can be relaxed. The metadata totals are unsuitable as exact counts for a role.

| Unique listing metric | Count |
|---|---:|
| IN tag / independent India location text | 530 / 470 |
| Remote plus India text | 54 |
| Internship / early-career signals (may overlap) | 141 / 54 |
| India text plus internship / early-career | 105 / 43 |
| Technology title / India text plus technology title | 207 / 176 |
| India text + technology + internship or early | 47 |
| Of those, internship / 2027 cohort cue / contact cue | 41 / 2 / 1 |
| Any 2027 mention / narrower cohort wording | 18 / 6 |
| No positive cohort pattern | 524 |
| Nonempty description / at least 1,000 cleaned characters | 530 / 506 |
| HTTPS application or posting link | 530 |
| Hiring email context / marked closed | 20 / 0 |
| Reported posted_at today IST / 24h / 7d | 188 / 227 / 496 |

Bengaluru 147, Hyderabad 32, Chennai 23, Pune 43, Mumbai 33, Gurugram 29, Noida 31. City counts overlap. The mixed run found 15 hiring cues and 408 substantial descriptions. Preview truncation and first occurrence deduplication affect these counts.

**Unsupported.** Exact first-publication counts for the broad FreeHire search, verified recruiter ownership, genuine remote work permission, complete 2027 eligibility, and market-wide recall. Calendar and application deadlines also contain 2027. The six cohort cues are explicit wording matches, potentially including restrictions. Treat all as review candidates. Absence of a cue includes other batches and unstated requirements.

## Employer boards

| Platform | Boards OK / tried | Mean ms | Mean bytes | Raw | Unique | India | Intern | Early | Tech | Dated | JD | Contact cue | Link |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Greenhouse | 14/14 | 242 | 742,481 | 719 | 719 | 237 | 20 | 4 | 209 | 718 | 719 | 6 | 719 |
| Ashby | 10/10 | 142 | 270,925 | 220 | 220 | 106 | 0 | 0 | 85 | 220 | 220 | 0 | 220 |
| Lever | 3/3 | 938 | 421,413 | 69 | 69 | 33 | 1 | 0 | 39 | 0 | 69 | 0 | 69 |
| SmartRecruiters | 5/5 | 395 | 202,489 | 500 | 500 | 47 | 7 | 10 | 58 | 500 | 0 | 0 | 0 |
| Workable | 2/2 | 398 | 1,701,641 | 653 | 586 | 282 | 10 | 16 | 15 | 586 | 586 | 7 | 586 |
| **Total** | **34/34** | **306** | **552,469** | **2,161** | **2,094** | **705** | **38** | **30** | **406** | **2,024** | **1,594** | **13** | **1,594** |

Total 18,783,945 bytes, 10,394 ms. Median 217 ms, nearest-rank p95 752 ms, maximum 1,767 ms. Median 269,255 bytes, p95 3,279,322, maximum 3,738,603. Repeated Workable shortcodes account for 67/2,161 (3.10%). Counts retain first location and may suppress city variants. Unique means provider + board + posting ID or shortcode. Cross-board syndication possible. All five SmartRecruiters first pages truncated at 100. No detail requests. Link includes HTTPS posting pages, not necessarily direct forms.

**Measured date semantics.** Greenhouse first_published had 45 in seven days and zero today or in 24 hours. Ashby last publication had 21 in seven days. SmartRecruiters release had 297 in seven days, 27 in 24 hours and 26 today. Workable calendar-only dates confirmed on recheck, excluded from rolling windows. Lever creation dates excluded. No further original dates established.

India location subset had 10 internship, 8 early, 168 technology and 6 combined junior technology signals. The title regex can include unrelated data and graduate roles and miss uncommon titles. A contact cue needs an application phrase close to email syntax. It establishes neither recruiter identity nor an invitation to contact. Verify source, current status and instructions manually.
