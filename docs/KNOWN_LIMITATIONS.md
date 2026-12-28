# Open limitations

* Phase 1B verified HTTP reads. Exact vacancy and recruiter coverage, broad original publication dates and sustained production throughput remain unknown.
* Consumer quota pages verified. Service signup, India availability and portal policy checks remain incomplete. Upstream code may differ from hosted behavior.
* The owner independently observed one successful scheduled Phase 1B fetch. The owner also verified the Phase 2 Google pilot. Sustained runtime, cleanup and recovery remain unverified.
* Phase 3 was tested locally with a simulated Google bridge. The [owner confirmed](PROGRESS.md) script version 1 and dialog opening from Sheets. Real file extraction, blob worker behavior and persistence remain unverified. Use a modern desktop browser. The fallback form is intentionally smaller than the wizard.
* No OCR, password support or guaranteed reading order. Abbreviated years, implicit employment, unconventional layouts, headings and acronyms may be misread. Check every fact and excerpt. [Synthetic results](PHASE_3_TEST_REPORT.md) cannot establish general accuracy.
* The new profile is optional. Only [mapped fields](PROFILE_MIGRATION.md) influence discovery. Legacy data, exports, generated results and Google revision history survive profile reset.
* New code uses serial HTTP, full snapshots on many boards, bounded details and a full private cache read. Large or fragmented Sheets can be slow. The job table retains historical keys, which consume space even after text compaction. Scheduler limits are estimates and a blocked operation may outlast the deadline.
* Offset pagination can move, providers may return incomplete lists with HTTP 200, and a detail failure may defer a whole page. Two absences reduce false removals without eliminating them. ID reuse, calendar precision, shared application links and repost corrections require manual checks.
* Text caps, language heuristics and missing structured fields limit eligibility, contact and salary evidence. Always review the original posting and application instructions. FreeHire uses a moving personal search window. No full-corpus or permanent availability claim.
* Registry names are imperfect identifiers. Metadata cannot establish employer domicile or India hiring. Native adapter compatibility is syntactic.
* Baseline limits include 60 source slots, mixed feed dates, stale cached results, brittle language rules, partial paging, repost ambiguity and non-atomic writes. See EXISTING_PROJECT_AUDIT.md.
* Current repository license for sharing original code remains unspecified. See LICENSING.md before redistribution.
