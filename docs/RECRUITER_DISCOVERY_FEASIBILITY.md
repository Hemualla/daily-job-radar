# Contact evidence · 27 December 2026

| Role | Acceptable evidence for manual review | Boundary |
|---|---|---|
| Original poster | Listing explicitly names poster | May be a syndicator |
| Vacancy recruiter | Job or official hiring announcement invites contact for that requisition | Check job ID, date and instructions |
| Company recruiter | Current public professional profile and explicit recruiting invitation | No assumed ownership or address harvesting |
| Hiring manager | Team hiring notice signed by manager | Title alone insufficient |
| Founder | Founder explicitly inviting applications for that opening | Verify company and recency |
| General careers inbox | Official careers page, job description or application email | Label general, no inferred personal name |

Prefer job-specific published invitations. User-supplied verified contacts need source and role scope. Record minimal evidence and last checked time privately. Suppress ambiguous, accommodation, security, support and privacy addresses and respect portal-only or no-contact instructions. Reconfirm before manual use. No guessing, mailbox probes, private data, bulk lists, scraping professional networks, automated messaging or paid enrichment.

FreeHire internal/api/handler/recruiter_contacts.go requires account and paid entitlement. It requests a company domain, caches results for 30 days (empty seven) and checks removals. internal/platform/contactfinder/contactfinder.go uses CONTACT_FINDER_URL and bearer token for /v1/find and /v1/check. That private service and data supplier are absent. Confidence labels and removal checks cannot establish mailbox ownership, deliverability or assignment to the vacancy. The open repository alone cannot reproduce discovery. No contact endpoint called.

Existing jrPostingContact and jrResolve are inexpensive fallbacks. Most sources may expose only application forms. Contact coverage and precision remain unknown with no successful job reads. Count confirmed invitations per reviewed vacancy and distinguish role contacts from inboxes in future tests.
