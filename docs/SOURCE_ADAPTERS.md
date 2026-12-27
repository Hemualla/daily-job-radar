# Public source adapters

Use one HTTPS board path with no credentials, query, fragments or nested paths. Slugs preserve case. Greenhouse accepts its boards alias. The fixed FreeHire URL is the sole search exception. The registry never supplies an arbitrary fetch target. All requests are GET, redirects disabled. Returned links are for manual review. Check provider terms before ongoing use.

| Source and accepted host | List and dates | Limits and detail strategy |
|---|---|---|
| Greenhouse · job-boards.greenhouse.io | Board jobs with content, first_published only, updated_at separate | Numeric ID detail for relevant missing dates. Null internal_job_id excluded. |
| Ashby · jobs.ashbyhq.com | Listed jobs with compensation, publishedAt is last publication | Preserves identifier case, secondary locations, plain or HTML text and salary component when present |
| Lever · jobs.lever.co | JSON postings, skip and limit 100, createdAt is creation | Hosted and apply URLs, categories, lists and salary range. No inferred publication. |
| SmartRecruiters · careers.smartrecruiters.com | Public company postings, offset and limit 100, totalFound, releasedDate | Relevant summaries may fetch jobAd sections and application link. Others can remain partial. |
| Workable · apply.workable.com | Public widget accounts with details, published_on calendar | Shortcode within account, combine repeated location rows. Availability and public access can change. |
| FreeHire · https://freehire.me/api/v1/agent/jobs/search | countries=IN, sort=posted_at, order=desc, description_format=text, limit=100, offset 0 then 100 when available | Personal use only. Reject ignored parameters/values or missing IN tag. Reported date only. Keep provider attribution, slug and returned links. Search window cannot establish closure. |

The shared adapter exposes url, list and read, with optional total, paged and detail. SourceManager checks the envelope. JobNormalizer validates each retained posting. Transport paces each provider separately and shares cooldowns across its boards. JobCollector owns bounded details, page completion and counters. The pilot uses list reads only.

FreeHire requires both the Sources checkbox and Radar settings B3, off by default. Use only after reviewing [terms](https://freehire.me/terms#data-licence). Never distribute results, bulk mirror, submit a résumé, resolve redirects automatically or use paid contact services. The personal gate concerns normal scans. The separate opt-in live script explicitly includes one personal search. See [licenses](LICENSING.md).
