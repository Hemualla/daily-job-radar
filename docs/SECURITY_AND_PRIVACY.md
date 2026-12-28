# Security and privacy across phases

### Phase 3C.1

Opening the library reads existing storage without initializing it. Reanalysis requires explicit consent and revision checks. Snapshots in G–I contain private data and persist independently of ordinary record deletion. Do not share the Sheet or treat hidden cells as access controls. Attaching originals requires explicit permission, existing file fingerprint and verified private ownership. No additional runtime scopes. [Recovery and retention](PHASE_3C1_UPGRADE.md).

The [multi pilot](PHASE_3C_DEPLOYMENT.md) accepts only current-document and UI permissions plus optional drive.file with Drive v3. File checks require owner-only permission metadata and a matching SHA-256. User ownership and privacy of the Sheet must be checked manually. Do not share exports. Removing a library record does not erase older schema 1 slots, backups, revision history or Drive trash.

Apply SAFE-01 through SAFE-03 and SEC-01 through SEC-04 at every change. This is a design and review policy. [Current profile behavior](PROFILE_PRIVACY.md) and [deployment safeguards](DEPLOYMENT_SECURITY.md) describe implemented controls.

| Boundary | Required control | Failure response |
|---|---|---|
| Public GitHub and development | Synthetic files only. Exclude personal résumés, contact records, IDs, tokens, client JSON, backups and raw responses. Review dependencies, permissions and generated artifacts. | Stop publication, isolate exposure and revoke affected credentials. |
| Owner release | Use pinned reviewed code, separate desktop OAuth and exact target checks. No secrets in CI. Keep encrypted local storage and private backups. | Abort on mismatch. Inspect [recovery procedure](DEPLOYMENT_ROLLBACK.md) before retrying. |
| Personal installation | One private Sheet, script, grants and storage area per user. Hidden tabs offer no access control. Confirm parent sharing and validate every server operation against the bound installation. | Reject cross-installation IDs, shared destinations and stale revisions. |
| Documents and web content | Treat every file, alert, instruction, job and contact as untrusted data. Bound parsing and decompression. Render text inertly. Allow only validated HTTPS destinations, approved hosts for automated fetches and checked redirects. | Reject unsafe links and active content. Never let text invoke tools or alter policy. |
| Export and display | Escape formulas including leading whitespace and =, +, - or @ in Sheet and CSV cells. Validate imports. Keep backups private and disclose retention. | Reject unsafe exports and recover from a verified copy. |
| Communications | Use public professional evidence with dates and suppression. No guessed contact details. Optional personal channels require separate consent. | Suppress stale or conflicting contact suggestions. Never auto-send or auto-apply. |
| Diagnostics | Record stage, duration, counts and error class. No payloads, URLs with tokens, filenames, personal fields or identifiers. | Redact and stop unsafe logging before further tests. |

Provide understandable export, revocation and deletion options. Distinguish deletion in the application from Drive trash, Google revisions, downloads and backups. Preserve retained application history and warn before irreversible removal. Never send personal information to an external model without explicit authorization. Maintain a free local fallback.
