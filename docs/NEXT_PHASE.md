# Phase 3C specification · multi-résumé management

**Phase 3C.1 handoff.** First review [measured results](PHASE_3C1_REPORT.md). After separate permission follow the [in-place upgrade](PHASE_3C1_UPGRADE.md) and check revision 14 before any new writes. Phase 3D is planned only. Evaluate a private full-screen application, responsive navigation, overview, settings, shared components, résumé management and technical storage separation within the existing free cloud execution model. No Phase 4 work.

## Historical Phase 3C specification

**Implementation handoff.** See [actual behavior and deviations](PHASE_3C_REPORT.md). The specification below preserves the original design. Original [isolated verification](PHASE_3C_DEPLOYMENT.md) instructions are retained for history. Stop before Phase 4. Covers RES-01 through RES-08 in the [checklist](FEATURE_CHECKLIST.md). Preserve the verified pilot and both existing build targets. This scope ends at reviewed candidate data. Ranking jobs belongs to Phase 4.

## Interface and workflow

1. Launch from the bound Sheet menu. Offer **Add résumés**, **Resume draft**, **Manage versions** and **Review master profile**. Keep existing single-file, paste and manual entry paths. Show the privacy notice, storage location, supported formats and limits before selection.
2. Choose several PDF, DOCX and UTF-8 TXT files together. Display one queue row per file with editable name, size, format, progress, duplicate status, retry and cancel. Accept at least seven in one selection. Page the list and process in bounded batches without a fixed seven-item ceiling. Initially retain the current 3 MB per-file guard subject to measurement. Never silently truncate a batch.
3. Validate size, extension, signature and encoding before parsing. Bound decompressed size, XML complexity, pages and processing time. Hash original bytes. Compare within the installation and current batch. Exact duplicates offer reuse or skip, similar text prompts comparison. A shared original cannot be deleted while still referenced without explicit reconciliation.
4. After consent stage bytes in a private app-created Drive folder using per-file operation IDs. Check byte count and digest after readback. Commit the staged version and file pointer together logically. A failed upload leaves the previous version active. Never log file names or contents.
5. Reuse local text extraction and normalize by section. Extract skills, education, projects, certifications, internships, employment, achievements and professional or portfolio links. Retain page or paragraph, excerpt, parser version and raw value. Show high, medium or low confidence with reasons such as a recognized section or ambiguous date. Missing text, encrypted files, scans, corruption and incomplete sections require review. Offer retry, local conversion or manual entry. Never infer a negative fact from absence.
6. Suggest multiple domains from title phrases, verified skills and project terms using a versioned alias dictionary. Show matching phrases and confidence. Ties can remain unresolved. Let the user add, remove or lock domains per version. Do not overwrite manual labels on reparse.
7. Present safe text preview alongside editable fields. The manager lists name, active version, labels, review state and history. Permit rename, replace as a new immutable version, compare any two versions by added, removed, changed and conflicting facts, restore as a new revision, archive, export and confirmed deletion. Show affected master facts and application links before deletion. Default to cancel.

## Reconciliation and recovery

Use the [logical model](DATA_MODEL.md). Keep each résumé's evidence independent. Normalize aliases for comparison, merge equivalent values with all evidence links and retain unique facts as proposals. Different grades, dates, employers and overlapping roles need a side-by-side choice. Allow choose, correct, keep distinct or defer. Do not select a value by frequency. Save corrections as new facts. Only reviewed, confirmed facts enter the master. Never attribute a master-only skill to a particular file. Preview the master diff and require explicit confirmation under a revision lock.

Suggested item states are selected → validated → staged → extracted → reviewed → committed. Record failed stage and retry only that item. A local parse interrupted before upload may require reselection and digest verification. Resume from verified private bytes where available. Reconcile orphans after interruptions by operation ID before retrying. Show failed items without undoing successful siblings. Export a private schema-versioned manifest with checksums plus separately recoverable original files. Validate paths, hashes, ownership and references on import into staging. Never trust imported Drive IDs. Restore only after review.

## OAuth and privacy gate

Keep the existing bound-document UI and current spreadsheet access. Proposed scopes share the prefix https://www.googleapis.com/auth/ and are **spreadsheets.currentonly**, **script.container.ui** and **drive.file** for new app-managed originals. Test the Advanced Drive service, API enablement, actual manifest and generated scopes in a separate project. Avoid broad DriveApp access. A REST fallback via UrlFetchApp would add script.external_request and conflict with existing pilot isolation. Do not silently enable it. Deployment uses separate script.projects consent and preserves the manifest, so a new runtime scope needs deliberate owner review and a separate configuration step.

Confirm effective folder privacy, reject shared destinations and keep credentials off the client. If file-scoped access fails, retain the present single-résumé workflow or allow manual private storage with local review. Report managed originals as blocked until verified. Do not request Gmail, AI or trigger access. Apply [privacy controls](SECURITY_AND_PRIVACY.md).

## Reversible schema 1 migration

1. Inventory active, previous and draft slots, step, mode, document binding and revision using the v1 reader. Export and verify a private snapshot of all occupied slots and pointers. The existing working JSON export alone is insufficient. Record tracker counts and hashes. Abort on unreadable or mismatched state.
2. Stage new records beside v1 under a migration ID keyed to source revision. Create a legacy résumé with historical versions where evidence exists. Mark missing originals unavailable. Keep drafts unconfirmed and preserve preferences, locked values, evidence and prior confirmation state. Leave legacy application version references unknown.
3. Validate counts, field equivalence, references and checksums. Recheck revision under lock. Show a diff, request confirmation, publish a separate schema pointer only after readback and retain v1 unchanged. Repeated execution must reuse staged IDs. Do not mix writers across schema versions.
4. On interruption resume validated stages or discard only owned staging. On rollback freeze edits, export newer changes, restore prior pointer and compatible source, then verify old reads and application hashes. Never discard new files or overwrite user history. Source rollback alone cannot restore data.

## Acceptance and release sequence

Use seven distinct synthetic originals together. Include a backend PDF, analytics DOCX with a table, cloud TXT, two-column data PDF, hybrid ML/backend DOCX, graduate TXT and internship PDF. Seed conflicting degree dates, aliases, identical project names and a unique fact per file. Keep an expected fact and source ledger.

- Verify seven independent histories and seven byte-identical originals after reopening. Add an eighth distinct file. Repeat a duplicate, rename, replace, archive and cancel deletion. Confirm deletion on a disposable record only. Check prior application references.
- Compare versions, correct a domain, defer a conflict, confirm a master and reopen. Verify no unsupported or cross-file claims. Report extraction errors by field and format against labels.
- Separately inject scanned, encrypted, malformed, oversized and hostile files, exhausted storage, missing grants, simultaneous edits and interrupted migration. Require zero silent loss, private leakage or duplicated committed items.
- Run existing and new fixture suites first. Review pilot build guards and manifest compatibility before proposing a new isolated package. After separate deployment approval use a fresh private bound test document, reviewed SHA, backup, preview, explicit write approval, HEAD and version readback and a rollback rehearsal. Run the seven-file tests from Sheets with owner consent. Preserve version 1's project and keep triggers off. Require owner acceptance before any upgrade or Phase 4 decision.
