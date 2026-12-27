# Daily Job Radar V2

A personal job-search assistant for Google Sheets. It checks public feeds hourly in Google Apps Script, groups jobs by domain, highlights eligibility and prepares emails for manual review. Your computer can be off. It never submits an application, reads Gmail or sends messages.

## Install once per person

1. On desktop, open [a new private Google Sheet](https://sheets.new). Choose **Extensions → Apps Script**.
2. Open [Code.gs](Code.gs) in GitHub and click **Copy raw file**. Replace the entire default script with that code. Save.
3. In the function dropdown, select **setupRadar** and click **Run**. Review the permissions for this spreadsheet, scheduled triggers, the dialog and external job feeds. Only authorize code you trust. No card, API token or paid service is required.
4. When the first scan finishes, reload the Sheet. Open **Job Radar → Import résumé text** or edit **Profile B4** directly. Paste plain text only. Import replaces the skill list with recognized terms and switches off skill claims until you confirm them. Check for omissions and false matches. The script does not save your full résumé.
5. In **Profile**, edit location, exclusions, batch, experience and enabled domains. Defaults are examples for Indian graduates. Set B31 to No to review clear mismatches instead of hiding them.
6. In **Outreach**, fill your name, introduction, portfolio and one true project example per domain. Enable B5 only after verifying your skills. Select **Job Radar → Refresh now**.
7. Check **Overview**, **Sources** and **Scan log**. Confirm a second successful scan after the hourly trigger runs. Use **Pause checks** or **Start hourly checks** from the menu.

Existing V1 users can back up their Sheet, replace the same script and rerun setupRadar. Keep the original tabs and leave Profile row 31 and the new tab names available. Setup restarts the hourly trigger. Share the code with friends. Keep populated spreadsheets, hidden columns and contact records private.

## Daily use

- **Today** uses publication dates in India time. Ashby may report a repost. **All matches** also includes undated jobs. Lever creation dates and edit timestamps alone do not qualify as published today. Check the actual posting before applying.
- **Select a result row → Job Radar → Copy email for selected job**. Check the contact evidence, follow instructions and paste the fields into Gmail yourself. On mobile use columns R, T and U. Attach your résumé yourself if appropriate.
- **Contacts** accepts a sourced public hiring address for a job or a general inbox for a board. The scanner checks posting text only. It cannot reliably discover the original poster, search private databases or guarantee deliverability. Published instructions against direct email suppress drafts when detected.
- **Track selected job** saves a link once in **Applications**. Update stage, follow-up date and notes there. The overview counts due dates on refresh. There are no automatic reminders. Result rows are replaced every scan. The tracker persists.
- **Relevance** is a sorting aid. Points come from title (20), matched share of detected skills (30), overlap with your domain project (15), experience (15), graduation wording (10), location (5) and early-career title (5). Uncertain signals can receive partial credit. Review flags cap the score at 49. Skills to check may be optional. The score does not predict hiring.

## Sources and limits

New installations enable 42 starter boards. Edit Sources rows 2–61 with a company and its public board URL. Supported patterns include:

- https://job-boards.greenhouse.io/pay2dc
- https://jobs.ashbyhq.com/sarvam
- https://jobs.lever.co/acceldata
- https://careers.smartrecruiters.com/BoschGroup

The optional **FreeHire India** row is disabled. Before enabling it, check [FreeHire's personal-use terms](https://freehire.me/docs/api.md). Do not distribute its feed in a product. No recruiter lookup or API key is used. Only fixed search parameters go to FreeHire. Your profile stays in the bound script and Sheet.

To measure coverage, scan once without FreeHire, enable it and refresh. Compare the source's raw match count with retained FreeHire rows in Overview. Inspect those postings for eligible Indian roles and overlapping links. This is a comparison aid, not a validated count of unique openings. Direct links and some exact company/title/location matches are merged. Distinct tracking URLs, different spellings and reposts may survive.

SmartRecruiters and FreeHire read up to two pages of 100 per scan. SmartRecruiters checks up to 20 matching descriptions. Greenhouse checks up to 24 missing publication dates. Each scan rotates the starting feed, stops starting new fetch batches after roughly 160 seconds and may retain failed-source rows for 24 hours. The script pauses automatic scans after approximately 70 minutes of recorded trigger runtime per IST day. Other scripts, slow responses and [Google quotas](https://developers.google.com/apps-script/guides/services/quotas) can affect availability. Check Sources for errors and disable consistently failing boards. Logs keep the last 500 scans.

No guarantee of full coverage, free-tier continuity or live provider compatibility. No login scraping, paid AI, automatic email or application submission. For an empty Today tab, first check All matches, Profile and Sources.

## Development

Run **node --test test.cjs** on Node 22 or later. Tests use synthetic listings, mocked HTTP and partial Google service stubs. No external dependencies. Real permissions, source availability, trigger timing and Sheets rendering need an authorized installation.

## Credits

Employer registry by the [Career Ops contributors](https://github.com/career-ops-hq/career-ops/tree/main/employers), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Selected PayPay India and Pippin Technologies India board records were reduced to names and board identifiers. Preserve attribution when sharing. The filtering and drafting logic is implemented independently. [FreeHire](https://github.com/strelov1/freehire) provides the optional search endpoint. Job descriptions belong to their respective providers.
