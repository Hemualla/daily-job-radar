# Open limitations

* Phase 1B verified HTTP reads. Exact vacancy and recruiter coverage, broad original publication dates and sustained production throughput remain unknown.
* Consumer quota pages verified. Service signup, India availability and portal policy checks remain incomplete. Upstream code may differ from hosted behavior.
* The owner independently observed one successful scheduled Phase 1B fetch. The Phase 2 pilot, UI, quota consumption, actual trigger cleanup, reliability and recovery in Google remain unverified.
* New code uses serial HTTP, full snapshots on many boards, bounded details and a full private cache read. Large or fragmented Sheets can be slow. The job table retains historical keys, which consume space even after text compaction. Scheduler limits are estimates and a blocked operation may outlast the deadline.
* Offset pagination can move, providers may return incomplete lists with HTTP 200, and a detail failure may defer a whole page. Two absences reduce false removals without eliminating them. ID reuse, calendar precision, shared application links and repost corrections require manual checks.
* Text caps, language heuristics and missing structured fields limit eligibility, contact and salary evidence. Always review the original posting and application instructions. FreeHire uses a moving personal search window. No full-corpus or permanent availability claim.
* Registry names are imperfect identifiers. Metadata cannot establish employer domicile or India hiring. Native adapter compatibility is syntactic.
* Baseline limits include 60 source slots, mixed feed dates, stale cached results, brittle language rules, partial paging, repost ambiguity and non-atomic writes. See EXISTING_PROJECT_AUDIT.md.
* Current repository license for sharing original code remains unspecified. See LICENSING.md before redistribution.
