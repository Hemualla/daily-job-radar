# Permitted discovery · SRC-01 through SRC-10

## Decision register · 28 December 2026 IST

Assessments apply to **each** named candidate in its row. Existing adapters have [sample evidence](PHASE_2_TEST_REPORT.md). Other entries are planning hypotheses, with access and rights unverified unless explicitly documented. No permission follows from a public URL. All candidates have a ₹0 ceiling. Reject paid-only feeds. Before activation record a dated terms URL, permitted operations, auth, geography, observed availability, unique yield, upkeep, cost and reviewer for each provider and tenant.

| Stage and candidates | Access, permitted use and auth decision | Reliability and expected contribution | Upkeep and free fallback |
|---|---|---|---|
| 6A Greenhouse, Lever, Ashby | Existing public list reads without keys. Recheck terms and board identity. | Sampled reachable, strong direct links, date semantics differ | Medium, verify against careers page |
| 6A SmartRecruiters, Workable | Existing public paths, review tenant and paging permissions | Sampled lists, detail coverage uncertain | Medium to high, limit pages and link out |
| 6A Workday, iCIMS, Oracle Recruiting, SAP SuccessFactors, Jobvite, Eightfold, Phenom | Tenant-specific careers pages. No private endpoints. Confirm authorized feed and credentials individually. | Potential large employers, variable schemas and access | High, keep official links |
| 6A Recruitee, Teamtailor, BambooHR, Zoho Recruit, Freshteam, Darwinbox, Breezy HR, Comeet and new ATS | Seek documented public boards or authorized exports. Keys and rights unknown. | Potential smaller firms and regional hiring, unmeasured | Medium to high, manual company imports |
| 6B FreeHire | Personal search only with double opt-in and [terms](FREEHIRE_ANALYSIS.md) review | Sampled aggregator, possible mirrors and reported dates | Medium, prefer direct board |
| 6B LinkedIn, Naukri, Indeed, Foundit, Glassdoor, Shine, TimesJobs, PlacementIndia | No automated collection approved. Prefer native saved searches or permitted alerts, accounts may be required. | Broad reach, duplicate and freshness risks | High, user opens link or saves listing |
| 6B Cutshort, Hirist, Instahyre, Wellfound, Weekday, Apna and emerging portals | Verify official free feed first. Treat login-only matches as private. | Potential specialist, startup or local coverage, unknown stability | High, voluntary link entry |
| 6D Internshala, Unstop, Superset, Freshersworld | Public notices or opt-in alerts only where allowed. Account or institution restrictions possible. | Graduate and event coverage, deadlines change | High, verify organizer notice |

6C treats startup directories, Y Combinator, VC portfolios, incubators, accelerators and funding news as employer leads. Confirm the official site and India eligibility before activation. Include global capability centres, smaller technology firms, product and service employers. 6D also covers every opportunity class in SRC-04. Confirm official government and PSU notices, competition dates, walk-in venues, public referrals and international remote eligibility. Exclude expired lead lists from job counts.

6E is optional. Prefer user-selected alert text or links. Any future mailbox access requires a separate revocable grant and minimal retention. Do not forward personal mail. Never evade authentication, CAPTCHA, platform restrictions or rate limits. An access challenge pauses collection.

## Operational policy for 6F and 6G

- Start from the [current registry](EMPLOYER_REGISTRY.md) of 42 starter boards, 20 selected, optional personal row and 1,000 extension slots. The historical registry census measures candidates only. Discover new sources into a disabled review queue. Require rights and observed usefulness before enabling.
- Normalize employer identity and native posting IDs, preserve original and direct apply URLs, retain mirror provenance and avoid fuzzy destructive merges. Fetch incrementally where supported. Cache by validator, checkpoint durable pages, bound concurrency per host and globally, honor Retry-After with capped backoff and jitter. Retain stale rows on failure. Archive on verified expiry or sufficient complete absence evidence. Never infer ineligibility from downtime.
- Separate posted today in user-local calendar time from rolling 24-hour, three-day and seven-day windows. Use publication evidence at available precision. Flag newly discovered by firstSeen, reposted by history, publication date unavailable when unknown and closing soon by an explicit deadline and configurable horizon. A date-only value cannot establish an exact rolling boundary.
- Per window report registered employers, active sources, distinct checked, complete successes, partials, failures, new employers, unique and relevant jobs, last success, overdue backlog, source-specific productivity and actual calls, bytes and elapsed time. Separate retries from distinct checks and estimates from measured consumption.
- Compare rotations over equal windows with the same eligibility rules. Rank incremental relevant accessible jobs per request and per minute, break ties by original evidence and freshness. Reserve exploration and overdue slots. Audit missed jobs against a small permitted manual sample and track stale links and false merges. Reduce failing sources before raising frequency.
