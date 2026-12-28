# Feature checklist

[Phase 3C evidence](PHASE_3C_REPORT.md) covers RES-01 through RES-08 with synthetic inputs and service doubles. Live file storage, restore and Google acceptance remain open.

67 stable requirements, one per row. Each row groups related acceptance details under one ID. Never renumber, reuse retired IDs or count individual examples as separate releases. [Master roadmap](MASTER_ROADMAP.md) defines sequence and business rules. [Progress](PROGRESS.md) links the evidence.

H means essential, M means important, O means optional. Dependencies identify capabilities, not permission to start. A dash means no internal prerequisite. All phases inherit SAFE controls and incremental security tests. Phase 13 dependencies are for final evaluation only.

**Planned** means specified. **Under development** means authorized work has begun. **Implemented** means source exists. **Tested with simulations** means controlled tests passed. **Live verified** requires scoped real evidence with attribution. **Blocked** records an unmet external dependency. **Deferred** requires a later decision. Status covers the whole row. A planned expansion can have working predecessors. No status implies production acceptance.


## Baseline · 1B–3B

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| BASE-01 | 1B | H | – | Live verified | One scheduled public board probe | One timed request writes results | Compare owner timestamp and HTTP status | One execution |
| BASE-02 | 2 | H | BASE-01 | Live verified | Isolated discovery pilot | 20 boards return aggregate counts | Reconcile 20 HTTP successes with pilot record | No sustained timing |
| BASE-03 | 2 | H | BASE-02 | Tested with simulations | Full collection, history, basic ranking, tracking and manual drafts | Replay leaves one tracked row and preserves notes | Engine and Sheet doubles plus outage replay | Production throughput unknown |
| BASE-04 | 3 | H | – | Tested with simulations | Single résumé wizard and four-slot profile store | Confirm, reopen, edit and roll back without altering tracker | Browser fixtures and storage fault tests | Google persistence and extraction accuracy open |
| BASE-05 | 3B | H | BASE-04 | Live verified | Pilot source backup, OAuth, upload and Google version | Owner confirms target and verified version 1 | Check owner report against release sequence | No independent private access |
| BASE-06 | 3B | H | BASE-05 | Live verified | Open the bound pilot menu dialog | Owner sees onboarding in Sheets | Record editor failure separately | Opening alone proves no save |
| BASE-07 | 3B | H | BASE-05 | Tested with simulations | Deployment rollback | Restore all prior files and manifest after approval | Lost response, version mismatch and drift tests | Live restore untested |

## Release constraints · all phases

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| SAFE-01 | All | H | – | Implemented | Enforce ₹0, no payment instrument, trial, billing, paid API or mandatory paid AI | Every integration works unbilled or stays off | Review signup and exhaustion behavior per release | Provider terms can change |
| SAFE-02 | All | H | – | Implemented | Human submits applications and sends external communications | No automatic submission or outreach path | Inspect network sinks and trigger targets | Third-party forms may change |
| SAFE-03 | All | H | – | Implemented | GitHub code, independent private Sheets and cloud runtime | No personal host or shared service identity needed for scans | Audit release inputs and trigger identity | Owner desktop for releases |

## Multi-résumé management · 3C

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| RES-01 | 3C | H | BASE-06 | Tested with simulations | Multiple simultaneous resume uploads. Support at least seven resume versions. Avoid hardcoding a seven-resume limit. PDF, DOCX and TXT support. | Seven mixed files accepted in one selection and an eighth can be added | Batch, size boundary and reordered retry | Device memory |
| RES-02 | 3C | H | RES-01 | Tested with simulations | Original file preservation. Private Google Drive storage. Resume preview. | Reopened bytes match original digest and preview is inert | Denied grant, quota and byte comparison | Free storage varies |
| RES-03 | 3C | H | RES-02 | Tested with simulations | Resume naming and renaming. Replacement and archiving. Safe deletion with confirmation. Resume version history. Duplicate detection. | Duplicate prompts, replace appends, cancel preserves all references | Rename, replace, archive, cancel and confirm deletion | Trash retention |
| RES-05 | 3C | H | RES-01 | Tested with simulations | Skills extraction. Education extraction. Projects extraction. Certifications extraction. Internship and experience extraction. Achievement extraction. Portfolio and professional links. | Facts remain attached to the right document | Compare each section to labeled mixed-format examples | Text order and omissions |
| RES-04 | 3C | H | RES-05 | Tested with simulations | Automatic domain identification. Multiple domains per resume. Manual domain correction. | Hybrid document retains two labels and manual edits | Ambiguous and corrected domain fixtures | Dictionary bias |
| RES-06 | 3C | H | RES-05 | Tested with simulations | Parsing confidence. Detection of incomplete or unreadable documents. Manual corrections. Source provenance for extracted facts. | Unreadable input never becomes confirmed evidence | Scan, truncation and corrected excerpt cases | No guaranteed OCR |
| RES-07 | 3C | H | RES-06 | Tested with simulations | Master candidate profile. Cross-resume conflict detection. User confirmation of conflicting information. Individual resume information preserved independently. | Only confirmed facts enter master, originals unchanged | Conflicting dates, equivalent skills and unresolved claims | Requires user decisions |
| RES-08 | 3C | H | BASE-04 | Tested with simulations | Resume import, export and recovery. Backward compatibility with single-resume profiles. | Round trip and restart preserve v1, drafts and applications | Restore to fresh test copy and interrupt migration | Absent originals cannot be reconstructed |

## Intelligence and interface foundation · 3C.1 and 3D

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| INTEL-01 | 3C.1 | H | RES-04 | Tested with simulations | Contextual classification and explanations | Abstain on weak signals, cap proposed roles and show contradictions | Seven variants and 40 held-out snippets | 87.5% primary, below target |
| INTEL-02 | 3C.1 | H | RES-07 | Tested with simulations | Shared review, comparison and bulk approval | Exclude unselected versions and unresolved facts | Empty, partial and seven-version browser flows | Manual review required |
| INTEL-03 | 3C.1 | H | RES-08 | Tested with simulations | Re-analysis and backup | Preserve IDs, overrides and prior confirmations | Revision 14, interruption and rollback | Reuses stored text only |
| INTEL-04 | 3C.1 | H | RES-02 | Tested with simulations | Original attachment and verification | Require matching digest and private access | Mismatch, denial and successful attach | Google grant unverified |
| SHELL-01 | 3D | M | INTEL-02 | Planned | Evaluate private unified interface | Demonstrate isolated responsive navigation and cloud compatibility for ₹0 | Desktop, mobile and separate accounts | No phase authorization |

## Matching · 4

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| MAT-01 | 4 | H | RES-07 | Planned | Job description parsing. Weighted relevance scoring. Semantic and lexical similarity using feasible free methods. Skill synonyms and abbreviations. Transferable skills. Role classification. Domain identification. Mandatory and preferred skill separation. | Explain each required and optional signal with job evidence | Negation, alias and transferable-role cases | Implicit requirements |
| MAT-02 | 4 | H | MAT-01 | Planned | Project relevance. Experience compatibility. Education compatibility. Individual scoring of every resume. Master profile matching. Best resume recommendation. Alternative resume recommendations. Cross-resume analysis. | Rank each active version and master separately with alternatives | Compare analyst and backend rankings, including ties | Master may contain extra facts |
| MAT-03 | 4 | H | MAT-02 | Planned | Missing skill identification. Truthful resume improvement suggestions. Explainable scoring. Configurable scoring weights. Manual resume override. Matching confidence. Matching evaluation using synthetic and realistic fixtures. | Weights total 100, override persists, gaps create no invented facts | Compare held-out realistic and synthetic labels, perturb weights | Confidence needs calibration |

## Eligibility and job quality · 5

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| ELG-01 | 5 | H | RES-07 | Planned | Graduation batch verification. Degree and branch requirements. CGPA and percentage requirements. Backlog restrictions. Academic gaps. Final-semester eligibility. Degree completion date. Certificate availability date. | Evaluate each academic rule against dated evidence | Boundary years, scales, missing grades and pending certificate | No assumed conversions |
| ELG-02 | 5 | H | RES-07 | Planned | Minimum and maximum experience. Fresher eligibility. Internship experience recognition. Employment type. Work authorization. Visa sponsorship. Joining availability. Shift requirements. Location restrictions. Remote eligibility. | Explain each work constraint separately | Overlaps, internship exclusions, sponsorship and restricted remote | Employer discretion |
| ELG-03 | 5 | M | ELG-02 | Planned | Salary and stipend preferences. Employment bonds. Training fees. Internship duration. PPO availability. Explicit eligibility uncertainty. | Display terms separately from user preferences | Unknown stipend, bond, fees and conditional PPO | Sparse listings |
| ELG-04 | 5 | H | BASE-03 | Planned | Expired vacancy detection. Broken links. Cross-platform duplicate detection. Reposted jobs. | Preserve canonical links and distinguish unavailable from closed | Mirror, repost, outage and expired deadline | Unstable IDs |
| ELG-05 | 5 | H | ELG-04 | Planned | Suspicious recruitment fees. Suspicious domains. Employer legitimacy indicators. Misleading titles. Scam warning indicators. | Show evidence-backed warnings without claims of certainty | Lookalike domain, fee and legitimate control | False positives |
| ELG-06 | 5 | H | ELG-01, ELG-02 | Planned | Confirmed eligible. Uncertain or needs verification. Confirmed ineligible. | Only explicit disqualifiers cause rejection regardless of score | Missing-only and high-score disqualified pair | Incomplete evidence |

## Source coverage · 6A–6G

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| SRC-01 | 6A | H | BASE-03 | Planned | Expand the employer registry and ATS adapters. Direct company career pages. | Reviewed ATS records map to canonical companies | Provider schema, rights and redirect checks | Tenant variation |
| SRC-02 | 6B | M | SRC-01 | Planned | Permitted portal and public feed integration | Each candidate has an access decision and fallback | Simulate login wall and policy withdrawal | Permission unknown |
| SRC-03 | 6C | M | SRC-01 | Planned | Startup directories. Y Combinator companies. Venture capital portfolio companies. Incubators. Accelerators. Recently funded startups. Global capability centres. Small and medium technology companies. Product and service companies. | Resolve leads to original employer boards before counting | Directory aliases and inactive startups | Stale directories |
| SRC-04 | 6D | M | SRC-01 | Planned | Off-campus recruitment. Graduate programmes. Walk-in recruitment. Hiring hackathons. Coding competitions. Fellowships. Apprenticeships. Research internships. Internship-to-PPO roles. Public referrals. Remote international jobs accepting eligible applicants. Government and PSU technical opportunities. | Preserve official eligibility and deadline for each opportunity type | Expired event, location and time-zone fixtures | Event churn |
| SRC-05 | 6E | O | SRC-02 | Deferred | Optional owner-authorized job alert ingestion | Off by default, revoke stops reads | Synthetic alerts, malicious links, revocation | Mailbox consent burden |
| SRC-06 | 6F | H | SRC-01 | Planned | Modular source adapters. Expandable source registry. Incremental collection. Intelligent source rotation. Pagination. Caching. | Automatically propose sources for review, resume partial scans | Changed cursor, repeated page, stale cache and rotation fairness | Full snapshots |
| SRC-07 | 6F | H | SRC-06 | Planned | Bounded parallelism. Retry mechanisms. Rate limiting. Execution checkpoints. Failure recovery. Source health monitoring. Automatic archiving. | Respect host budgets, recover checkpoints and archive only with sufficient evidence | 429, timeout, lock and partial failure injection | Provider limits |
| SRC-08 | 6F | H | SRC-06 | Planned | Employer and vacancy normalization. Source provenance. Direct application URL preservation. Source productivity ranking. | Keep all evidence links through merges and rank by measured yield | Mirror and tracking URL pairs | Ambiguous employers |
| SRC-09 | 6G | H | SRC-08 | Planned | Posted today. Posted within 24 hours. Posted within three days. Posted within seven days. Newly discovered. Reposted. Publication date unavailable. Closing soon. | Discovery alone never sets publication | IST midnight, 24-hour boundary and undated repost | Unknown dates |
| SRC-10 | 6G | H | SRC-07, SRC-08 | Planned | Registered employers. Active sources. Sources checked. Successful source checks. Failed sources. New employers discovered. Unique jobs. Relevant jobs. Last successful check. Coverage backlog. Source-specific productivity. Actual execution consumption. | Reconcile unique counts and consumption against run ledger | Replay fixed workload including failed and overdue sources | Other script usage invisible |

## Contacts and referrals · 7

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| CON-01 | 7 | M | SRC-08 | Planned | Recruiter discovery. Talent acquisition contacts. Hiring managers. Founders and co-founders. Official recruitment email addresses. Public professional contact information. Professional profile links. Public referral opportunities. | Show public role-relevant contacts and referral links only | Unknown address, no-contact instruction and stale listing | No private lookup |
| CON-02 | 7 | H | CON-01 | Planned | Contact source URLs. Verification dates. Confidence levels. Contact relevance. Previous communication status. Duplicate outreach prevention. | Block duplicate prompts and show dated provenance | Same contact across roles and prior outreach | Delivery unknown |

## Application assistance · 8

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| DRF-01 | 8 | M | CON-02, RES-07 | Planned | HR emails. Founder outreach. Referral requests. LinkedIn messages. Follow-up drafts. Cover letters. Internship enquiries. Interview thank-you messages. | Each template produces editable text only | Exercise all message types with missing evidence | Manual sending |
| DRF-02 | 8 | M | MAT-02 | Planned | Company-specific application answers. Role-specific application answers. Project-based answers. Availability and joining answers. Salary expectation answers. | Answers use only verified facts and user-approved terms | Missing salary and contradictory dates | No guessing |
| DRF-03 | 8 | H | DRF-01, DRF-02 | Planned | Character-limit-aware responses. Short and long variations. Copy buttons. Tone preferences. Resume attachment recommendations. Consistency checks. Unsupported claim detection. | Flag unsupported claims and show exact version before copying | Length boundaries, tone, attachment mismatch and clipboard denial | Site limits vary |

## Dashboard and tracking · 9

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| UI-01 | 9 | H | SRC-09, MAT-02 | Planned | Overview. Today's jobs. Recommended jobs. All jobs. Domain-wise jobs. Closing soon. Saved jobs. Applications. Resume manager. Recruiter directory. Follow-ups. Interview tracker. Analytics. Source health. Settings. | Each section opens with empty and populated states | Small screen navigation and cross-view counts | Sheets UI limits |
| UI-02 | 9 | H | RES-03, ELG-06 | Planned | Application lifecycle, priorities and exact résumé version | Stage changes retain notes and immutable version reference | Replay every stage and replace résumé | Legacy version unknown |
| UI-03 | 9 | M | UI-01 | Planned | Search, filters, sorting, bulk actions, mobile access, notes and CSV export | Only selected rows change and exported values are safe | Filtered bulk edits, narrow screen and formula payloads | Mobile dialogs limited |

## Cloud automation · 10

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| AUT-01 | 10 | H | UI-01, DRF-03 | Planned | Scheduled discovery. Scheduled matching. Scheduled resume recommendations. Scheduled contact enrichment. Automatic draft preparation. Automatic dashboard updates. | Stages complete independently within measured budget | Replay interruptions and compare outputs | Shared quotas |
| AUT-02 | 10 | M | UI-02 | Planned | Deadline reminders. Follow-up reminders. | One personal reminder per due event | Timezone shift, retry and cancellation | Trigger drift |
| AUT-03 | 10 | O | AUT-02 | Deferred | Optional personal daily digest. Optional Telegram notifications. | Explicit opt-in with private destination and disable control | Revocation, redaction and duplicate delivery | External privacy and cost |
| AUT-04 | 10 | H | AUT-01 | Planned | Failure notifications. Quota monitoring. Emergency pause. Execution recovery. Overlapping execution prevention. User-configurable frequency. Timezone-aware scheduling. | Stop safely, respect frequency and report failed windows | Overlap, hard timeout, quota and timezone tests | No exact timing guarantee |

## Feedback and analytics · 11

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| FDB-01 | 11 | M | UI-02 | Planned | Application feedback. Rejection reasons. Preferred companies and roles. Location preferences. Salary preferences. | Record voluntary feedback and editable preferences | Unknown rejection reason and changed salary | Self-report bias |
| FDB-02 | 11 | M | FDB-01, SRC-10 | Planned | Resume performance. Interview conversion. Recruiter response rates. Application funnel. Frequently missing skills. Source performance. Historical trends. | Show denominators and unknown outcomes for each metric | Small samples, duplicate events and zero denominators | No causal inference |
| FDB-03 | 11 | H | FDB-01 | Planned | Resettable learned preferences. Prevention of excessive recommendation narrowing. | Reset restores baseline and keeps exploration visible | Repeated narrow signals then reset | Sparse feedback |

## Interview preparation · 12

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| INT-01 | 12 | M | MAT-02 | Planned | Company research links. Job-specific preparation. Technical preparation checklist. Relevant project revision. Expected technical questions. HR questions. Coding preparation. Personalized introductions. | Preparation references the selected job and verified examples | Mixed technical and HR fixtures with missing projects | Questions are illustrative |
| INT-02 | 12 | M | UI-02, AUT-02 | Planned | Interview reminders. Assessment tracking. Interview notes. Follow-up preparation. | Keep private notes and linked event history | Reschedule, cancel and reopen | Manual updates |

## Security and reliability · 13

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| SEC-01 | 13 | H | SAFE-03 | Planned | Least-privilege authorization. Private resume storage. Credential isolation. Spreadsheet formula injection protection. External URL validation. Protection against malicious instructions in external content. | No execution of untrusted text, unsafe links or token disclosure | Scope diff, formula, URL and prompt injection fixtures | Platform consent |
| SEC-02 | 13 | H | RES-08 | Planned | Data export and deletion. Independent user installations. Backup and recovery. Migration testing. | Recover one installation without touching another | Export, delete, restore and interrupted upgrade | Provider retention |
| SEC-03 | 13 | H | MAT-03, SRC-10 | Planned | Regression testing. Resume parsing evaluation. Matching benchmarks. Large dataset testing. Quota exhaustion testing. | Record quality and capacity regressions against baselines | Labeled fixtures and quota stress tests | Synthetic bias |
| SEC-04 | 13 | H | BASE-07, AUT-04 | Planned | Partial failure handling. Interrupted run recovery. Deployment rollback. Diagnostic logging without private information. | Recover consistent state with redacted diagnostics | Fault each commit boundary and scan logs | No cross-service transaction |

## Installation · 14

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| INS-01 | 14 | H | SEC-02 | Planned | Independent private installations. Simplified installation package. Guided onboarding. User-owned Google resources. Separate user credentials and quotas. Resume upload. Profile review. Preference configuration. | Two owners configure distinct installations | Fresh accounts and revoked permissions | Tenant policies |
| INS-02 | 14 | H | INS-01, SEC-04 | Planned | Notification configuration. Scheduled activation. Version updates. Migration support. Installation health checks. No dependency on the original owner's personal account. | Independent upgrade and health check with activation opt-in | Upgrade, rollback and remove original account access | Distribution rights |

## Optional browser assistant · 15

| ID | Phase | Priority | Depends on | Status | Requirement | Acceptance | Test | Limitation |
|---|---|---|---|---|---|---|---|---|
| EXT-01 | 15 | O | INS-02 | Deferred | Supported application form autofill. Field recognition. Personal information filling. Education filling. Experience filling. | Fill only supported fields after deliberate invocation | Synthetic forms, hidden fields and unsupported site | Site rules and drift |
| EXT-02 | 15 | O | EXT-01, DRF-03 | Deferred | Resume recommendations. Application answer suggestions. Missing field identification. Application preview. Mandatory manual submission confirmation. | Preview gaps and stop before user manually submits | Cancel, malicious page and zero submit requests | No autonomous browser |
