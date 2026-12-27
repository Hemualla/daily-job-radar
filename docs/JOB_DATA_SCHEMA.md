# Normalized posting · V2.2

Radar jobs column B contains private JSON, one row per source posting. Missing facts use null, empty display text or absent optional lifecycle metadata. Timestamps are epoch milliseconds, formatted for people in Asia/Kolkata. The feed is untrusted data.

| Fields | Meaning |
|---|---|
| key, source, id, requisition, employerId | Board key plus pipe plus native posting ID, board, provider ID, optional employer reference and board-scoped organization. Ashby can fall back to the clean listing path. FreeHire uses its slug and a normalized name when no employer key exists. |
| company, website, career, platform, reliability, provider, external | Display name, optional website, validated board/search, provider, employer or aggregator, downstream identity evidence |
| originalTitle, title, description, excerpt, truncated, descriptionFingerprint, postingContact | Original text capped at 300, plain title at 240, cleaned description at 6,000, excerpt at 250. Fingerprint uses cleaned text from up to 130,000 input characters. Longer postings retain contact restrictions from that larger sample. |
| department, employment, internship, experience, seniority, education, graduation, requiredSkills, preferredSkills | Structured evidence when supplied. Internship is a title or employment signal. No inferred graduate eligibility or mandatory skills from keyword hits. Fields without reliable mappings stay null. |
| country, state, city, where, mode, remote, remoteEligibility | Location text capped at 420. Remote mode cannot prove permission to work from India. |
| salaryMin, salaryMax, currency, period | Supplied numeric range and units only. No exchange rate or annualization. |
| original, latest, published, dateBasis, calendar, reported, created, updated, deadline | Distinct date evidence. Only validated original, latest or release instants drive publication windows. |
| listing, apply, link | HTTPS listing, application and preferred open link, up to 2,500 characters each |
| first, seen, verified, changed, previousPublished, previousFingerprint, reposts, reopened, related, history, status, lifecycle | Observation and change evidence. Verification is feed presence, never proof the application form still accepts submissions. |
| cycle, page, absentCycle, misses, signature, summary, detailUntil, archived | Page replay, absences, payload and detail cache |
| partial, completeness, duplicate | Missing description flag, count of description, location, publication/calendar, apply and department fields (0–5). Duplicate status is unchecked in raw rows and resolved in the private result cache with alternate sources. |

Today compares the IST calendar day, inclusive midnight through now. Rolling windows use 24 or 168 hours. Source timestamps need an explicit offset or Z and a valid date. Invalid and missing values remain unknown. Future publications are withheld. Date-only and reported-only values never establish Today. The first 24 hours after observation can earn Newly discovered independently. Recent modification uses the last 24 hours. Expired deadlines and removals leave the active view, with evidence in history. Latest publications can include reposts.
