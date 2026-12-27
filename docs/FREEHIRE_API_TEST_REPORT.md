# Phase 1B · 27 December 2026 IST

**Measured.** Both public endpoints succeeded without credentials. The final full-text run returned 800 rows, 530 distinct slugs and 47 India junior technology signals in 16 requests. All 800 rows included the IN tag. No ignored filters or rejected values. Only 470 unique records had independent India location text. Six explicit 2027 wording hits, two in the 47. Full cohort qualification remains unverified. [Benchmark details](LIVE_API_BENCHMARKS.md) include request accounting and timestamp limits.

Run python -m experiments.freehire.search --full for agent descriptions. 50 results/page. The original 14 categories now include exact machine learning intern and backend development queries. Offsets 0 and 50 tested on the first two searches. Do not sum query totals. Guest limits and personal-use restrictions confirmed from [API](https://freehire.me/docs/api.md) and [terms](https://freehire.me/terms). Use only for optional personal research. No raw data distribution.

---

## Historical Phase 1 record · superseded where noted

# FreeHire public API · 27 December 2026 IST

Read first-party API contract in pinned web/static/docs/api.md before requests. Run python -m experiments.freehire.search from project root (standard library). No credentials, one-second spacing, 25 results requested per page, stop on access or rate restriction. Full planned query list lives in search.py. Search IN, count Bengaluru/Bangalore, Hyderabad, Chennai, Pune, Mumbai, Gurugram/Gurgaon and Noida locally. Geography params combine with OR. Query trailing words may be dropped. Inspect ignored filters, internship classification and remote eligibility before counting.

| Endpoint on https://freehire.me/api/v1/ | q | Result | Client elapsed |
|---|---|---|---:|
| jobs/search | data engineering | CONNECT 403 | 18 ms |
| agent/jobs/search | machine learning | CONNECT 403 | 11 ms |

Two failures, mean 14.5 ms to denial. No provider HTTP status, response body, rate headers or successful latency. Remaining 12 searches skipped after transport failures (AI, software engineering, backend, Python, cloud computing, DevOps, analytics, data science, graduate engineer trainee and software, data and AI/ML internships). No provider data retrieved. **All vacancy statistics unavailable**, including unique, India, city, remote-open-to-India, internship, entry, explicit 2027, unclear cohort, IST today, rolling 24 h/7 d, contacts, expired, duplicates, employer, salary, experience, required skills, links and filter precision. No evidence of zero vacancies.

Documented guest contract only: data array, meta.total/limit/offset, default 20 max 100. Ordinary and agent search separate 300/IP/60s pools. offset and company_slug further limited to 2/s. Free authenticated key shares 300/account/60s. Respect 429 and Retry-After. Search gives 1,000-character preview, agent full Markdown or text. Check public_slug, company, apply_url, enrichment and skills. Real limits and acceptance untested.

Use Asia/Kolkata, exclude future/naive values. reported_* counters describe feed timestamps only. Do not certify publication without original provenance. A cohort mention, skills array, seniority, remote tag or contact hint is only a review lead. Manual evidence review needed before claiming eligibility, actual required experience, employer acceptance or contact availability.
