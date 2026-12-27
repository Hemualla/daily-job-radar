# Career Ops · source audit 27 December 2026

[career-ops-hq/career-ops](https://github.com/career-ops-hq/career-ops/tree/e2c8bee414edf3adcf7c384d7b56a07305937f51) at e2c8bee414edf3adcf7c384d7b56a07305937f51. Local Node ESM CLI, Markdown agent modes, YAML profile/portals, TSV logs, derived SQLite and separate web viewer. package.json includes js-yaml, dotenv, parse5, pdfjs-dist, Playwright, undici and Google generative AI SDK. No installation or agent instructions executed. Scanner can run without a model. Browser and AI workflows add substantial runtime, provider credentials or local model resources.

## Registry census

From repo root run python experiments/employer_boards/registry.py ../career-ops. In the pinned sibling clone run node --permission --allow-fs-read=. seeds/employers-validate.mjs after review. Validation passed with 219 cross-ATS slug collisions under differing names in one warning, zero invalid identifiers detected. No network validation. 677 board files, 400 contributions, 433 inbox boards excluded. 29 populated platforms, 40 schema choices, 209 non-underscore provider .mjs files including non-ATS sources. File count is not a live integration count.

| Population | Records |
|---|---:|
| Greenhouse | 6,883 |
| Ashby | 4,076 |
| Lever | 2,193 |
| SmartRecruiters | 5,188 |
| Workable | 3,193 |
| Other | 38,692 |
| Total and unique canonical URLs | 60,225 |
| Duplicate URLs | 0 |
| Unique case-folded whitespace-normalized names | 58,491 |
| Excess name occurrences | 1,734 |
| Current four adapters, compatible region and slug | 17,830 |
| Exact starter platform and slug overlap | 37 of 42 |
| Additional board candidates | 17,793 |
| Additional normalized names vs matched subset | 17,421 |

Names are proxies. Legal entities and aliases unresolved. 510 of the four-platform records fall outside this compatibility screen. No row populates countries. Seven .in websites do not establish company domicile. Neither Indian employer count nor international firms currently hiring in India can be established. No active vacancy inference from a slug, region or company name.

## Component contracts

All .mjs rows below use JavaScript, MIT, no required AI, payment or account for local analysis or public reads unless specified. Node/filesystem imports need adaptation on Apps Script. L/M/H indicate estimated port complexity. Prefer independent JS implementation for logic, direct attributed selection for data. Paths relative to snapshot. LICENSING.md covers notices.

| Path | Inputs → output and dependencies | Decision and constraint |
|---|---|---|
| employers/boards/*/*.ndjson, employers/schema.json, seeds/employers-validate.mjs, lib/ats-board-url.mjs | JSON lines and manifests → canonical URL, validation errors via Node fs | CC BY data directly selectable, M offline index. Never load all into a Sheet. |
| scan.mjs, providers/_http.mjs, lib/board-truncation.mjs | YAML entries and provider context → normalized jobs, partial flags and history via HTTP and disk | H reimplement bounded pages, deadlines and partial flags. |
| providers/greenhouse.mjs, providers/ashby.mjs | board → JSON lists and title/location/link, GH targeted detail, Ashby posting API | L adapt host/region checks and timeouts. Large boards. |
| providers/lever.mjs, providers/smartrecruiters.mjs | slug → paged postings via HTTP | M adapt paging, US/EU and partial coverage. |
| providers/workable.mjs | widget account → jobs with details, also feed parsing | M independent pilot only after permission, republish dates and large feeds. |
| providers/bamboohr.mjs, providers/keka.mjs | tenant → careers/list or widget identifier and active JSON → roles | M tenant checks, redirects, undocumented interfaces. |
| providers/zoho-recruit.mjs | regional careers URL → embedded escaped data → roles | M regional and layout drift. |
| providers/internshala.mjs, providers/instahyre.mjs, providers/wellfound.mjs | AJAX card HTML, offset JSON, company HTML → summaries | H hold for policy. See INDIAN_JOB_PORTALS.md. |
| providers/ripplehire.mjs, providers/turbohire.mjs | company page → token or organization lookup and POST search → roles | H outside read-only pilot. No automated adoption. |
| prescore.mjs | JD, config/profile.yml, cv.md → weighted 0–5 title, requirements, domain and pay signals via YAML | M adapt unknown scoring (4/5), gate off by default. Distinct from AI evaluation. |
| jd-years.mjs, classify-tier.mjs | JD text or liveness API detail and title → required/preferred years, scope, tier | M reimplement months, degree alternatives, disagreement and review. No reliable 2027 rule. |
| jd-skill-gap.mjs | requirements and Markdown CV → named, prose-supported or missing skill | M adapt evidence labels. Heading dependent. |
| listing-fingerprint.mjs, detect-reposts.mjs | native provider/board/id via node:crypto, scan-history.tsv via fs and role-matcher.mjs → identity and suspected repost clusters | M independent keys. Two URLs on two dates in 90 days can be separate openings. |
| tracker.mjs, set-status.mjs | applications.md and status-log.tsv → derived SQLite and status changes | H use private Sheet event pattern instead of Node storage. |
| contact-lookup.mjs, contact-extract.mjs | company or pasted replies → contacts.tsv lookup or save | L skip private reply collection. No verified provider. |
| modes/contacto.md, modes/email.md | Markdown agent instructions plus evidence → persona messages and manual draft | Model/search tools may require account and payment. L independent templates only. |

Use pinned, filtered registry updates with provenance and removal checks. Validate terms per host before sampling, deduplicate by provider, region and board, prioritize confirmed India listings, then maintain a small private allowlist. No upstream runtime needed.
