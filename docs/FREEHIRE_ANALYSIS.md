# FreeHire · 27 December 2026

[strelov1/freehire](https://github.com/strelov1/freehire/tree/8b60c29f30f4fdecf0051507f82d84194b97914c) at 8b60c29f30f4fdecf0051507f82d84194b97914c. Reviewed implementation and first-party web sources. Hosted deployment equivalence unverified.

| Layer | Trace from repository root | What is available |
|---|---|---|
| Runtime | go.mod, docker-compose.yml, migrations/, web/package.json, web/src/routes/ | Go 1.27, Fiber, pgx, Postgres 18 with pgvector, Meilisearch, Redis, local S3 mock, SvelteKit/TypeScript and pnpm. Substantial persistent service stack. |
| Discovery | internal/ingest/sources/registry.go, ats/{greenhouse,ashby,lever}.go under that sources directory, smartrecruiters.go, workable.go, keka.go, zoho.go, registry_indeed.go | Mix of HTTP, browser and keyed sources. LinkedIn, Naukri and Instahyre adapters exist. Source availability conveys no permission. Adzuna and similar services have separate rights. |
| Ingest | internal/ingest/pipeline/pipeline_fetch.go, pipeline_stream.go, internal/job/jobderive/jobderive.go | Source objects → posting fields, slugs, deterministic skill and geography dictionaries. No hosted corpus included. |
| Enrichment | internal/job/salaryextract/parse.go, internal/job/reqextract/reqextract.go, internal/ai/enrich/{schema,runner,provider}.go | Parse salary range, currency and period. Heading-gated requirement lists complement model-derived prose, experience_years_min and classification. Unknowns remain possible. |
| Identity | internal/job/jobdedup/{jobdedup,fuzzy}.go, internal/job/jobreality/classify.go | Write-time and batch canonical roles can group city variants. Time-dependent freshness and repost classification rely on historical observations. |
| Dates | internal/ingest/sources/ats/{greenhouse,lever,ashby}.go, docs/API.md | Greenhouse first_published falls back to updated_at, Lever uses createdAt, Ashby uses publishedAt. last_seen_at, created_at and updated_at have different meanings. Default unseen closure after 48 h on complete crawls, some sources up to 35 days. No fixed refresh promise. |
| Search | internal/search/search/{client,document,embed}.go, internal/api/handler/agent_jobs.go, openapi/api.openapi.json | Meilisearch keywords, facets and skill vectors. Semantic chunks in Postgres. Agent route transforms output. |
| Personalization | internal/candidate/cvmatch/{compute,keyword,requirements}.go, internal/candidate/coverletter/{prompt,evidence}.go, internal/api/handler/cover_letter_drafter.go | Pure scorer takes rendered CV text, skills, title and optional analysis ledger. AI drafting needs evidence and provider infrastructure. No stand-alone free recruiter email pipeline established. |
| Contacts | internal/api/handler/recruiter_contacts.go → internal/ai/plan/plan.go → internal/platform/contactfinder/contactfinder.go | Authenticated POST, paidAI, account consumption, domain lookup, third-party bearer client, cache and removal checks. See RECRUITER_DISCOVERY_FEASIBILITY.md. |

## Rights and boundaries

MIT covers code. Read [web/static/docs/api.md](https://github.com/strelov1/freehire/blob/8b60c29f30f4fdecf0051507f82d84194b97914c/web/static/docs/api.md), [terms source](https://github.com/strelov1/freehire/blob/8b60c29f30f4fdecf0051507f82d84194b97914c/web/src/routes/terms/+page.svelte), docs/API.md and [hosted reference](https://freehire.me/docs/api.md) before use. Hosted pages blocked here.

* Guest scripts and personal noncommercial research permitted through documented API. Use descriptive User-Agent. Browser CORS limited to own sites. Private self-run dashboard fits personal purpose. Retention duration, broad private mirroring and distributing preconfigured clients to friends lack explicit clearance. Minimize retention. Each friend would need independent acceptance. Leave off in shared installs.
* Showing postings in a product offered to others, even free, requires a plan. Snapshot lists API $39/month and Data $129/month, 1,200 and 6,000 original-link reads per minute respectively. Paid plans still prohibit raw resale/feed redistribution. Separate AI plans do not license data. All excluded.
* Guest results often expose FreeHire redirects. Preserve source and attribution including Adzuna links. No general waiver of employer rights. No universal additional attribution rule established. No scraping outside API. No paid provider, access control workaround, hosted dataset import or automatic submission.
