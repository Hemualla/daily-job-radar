# Logical data model · proposed

### Phase 3C.1 compatibility

Schema 2 remains readable. An optional review object contains selected current version IDs and required preference keys. The decision signature includes normalized options and their contributing IDs. Changed evidence defers an existing decision until reviewed. Master facts store provenance. The reviewed ID list only indicates participation, never blanket approval of every field. Suggestions add evidence area, excerpt, count, role priority, filename support and contradictions. Library backups use verified snapshots in reserved columns G–I. [Restore rules](PHASE_3C1_UPGRADE.md) apply before reverting to old code.

## Schema 2 in the isolated pilot

RADAR_LIBRARY_V2 stores a document-bound pointer and hash. Private profile columns E and F alternate staged snapshots with a safe text prefix and readback before pointer publication. A–D remain schema 1. Records own stable IDs, active pointers, display name, archive state and version arrays. Each version holds source metadata, original hash, extracted text, facts, suggestions, chosen domains and review status. App properties link an optional Drive original by installation digest and version ID. Checkpoints store metadata only. Removed version IDs preserve future references. Manual facts, decisions, preferences and confirmed master provenance remain separate. See [limitations](PHASE_3C_REPORT.md). The remaining logical entities below are design targets.

[Existing schema 1](PROFILE_SCHEMA.md), [profile slots](PROFILE_STORAGE.md) and [engine tables](STORAGE_ARCHITECTURE.md) remain the current contracts. The following records describe target relationships, not installed tabs. Scope every key and lookup to one installation. Use opaque stable IDs, UTC instants with source timezone and precision, schema revision and optimistic write revision. Null means unknown. Keep private identifiers out of public code and diagnostics.

| Record and primary key | Relationships and proposed fields | Integrity rule |
|---|---|---|
| CandidateProfile · profileId + revision | confirmed fact IDs, preferences, domain choices, draft and active pointer | Publish only after confirmation |
| Resume · resumeId | profileId, display name, activeVersionId, archive state, createdAt | Renames preserve identity |
| ResumeVersion · versionId | resumeId, predecessor, sequence, private Drive file ID, MIME, byte count, digest, parser revision, domains, review state | Immutable content, nullable file for legacy import |
| Skill · skillId | canonical label, aliases, taxonomy revision, evidence fact IDs | Preserve original spelling and verified level |
| Project · projectId + revision | title, role, dates, skill IDs, outcomes, links, fact IDs | No inferred accomplishments |
| CandidateFact · factId | versionId or manual origin, type, raw and normalized value, excerpt locator, confidence, conflicting IDs, supersedes, decision | Corrections append evidence, unresolved claims excluded |
| Employer · employerId | canonical name, aliases, official domain, region, registry credit | Similar names require review |
| JobSource · sourceId | employerId where applicable, adapter, tenant, board URL, rights review, group, interval, enabled | Unique provider and tenant, default disabled for new leads |
| JobListing · jobId + revision | employerId, native keys, source observations, direct URL, published precision, firstSeen, lastSeen, closing, content hash, lifecycle | Preserve aliases and repost lineage without replacing original dates |
| EligibilityResult · evaluationId | job revision, profile revision, rules revision, verdict, reasons, unknowns, evidence | Independent of relevance score |
| MatchingScore · matchId | job revision, versionId or master revision, weights revision, components, confidence, gaps, rank | Each input tuple computed once |
| RecruiterContact · contactId | employerId, job links, public role, professional channel, source URL, checkedAt, confidence, suppression | No guessed addresses |
| Application · applicationId | jobId, versionId used, matchId, override, priority, event history, dates, notes, contactId | Append transitions, preserve unknown legacy version |
| CommunicationDraft · draftId + revision | applicationId or jobId, contactId, approved facts, versionId, channel, text, limit, copy status | Copy never implies sent |
| UserFeedback · feedbackId | applicationId or jobId, outcome, reason, preferences, timestamp, reset generation | Reset learning independently of application history |
| ExecutionLog · runId | stage, start, end, attempts, calls, bytes, counts, duration, error class, budget | Aggregate and redact |
| SourceHealth · sourceId + window | cursor, last attempt, last complete, next due, failures, cooldown, unique yield, runId | Partial runs cannot imply removal |
| WorkItem · workId | stage, entity revision, lease, due time, attempts, checkpoint, commit marker | Replaying a committed item is a no-op |

Store observations separately where many sources map to one job. Keep independent fact-to-version associations even for identical skills. An application references the selected immutable version, never a moving active pointer. Explicit erasure can remove bytes and private facts while retaining a minimal deleted-version marker where the user retains application history. Reconfirm or withdraw derived facts whose last supporting version is removed.

## Physical boundaries and retention

Use private Sheets for small indices, review decisions and user history. Keep file bytes and optional cold exports in private Drive after consent. Document Properties hold small pointers and leases only. Partition hot listings by source and month with a bounded index. Compact expired descriptions after a configurable grace period, keep minimal deduplication keys and cap diagnostic windows. Never automatically purge user-owned applications or originals. Rebuild disposable scores on input changes. [Phase 3C migration](NEXT_PHASE.md) defines cutover and recovery.
