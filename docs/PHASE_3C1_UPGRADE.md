# Phase 3C.1 · upgrade the existing multi pilot

**Preparation only. Wait for explicit owner authorization before using Google.** Keep the Phase 3B pilot and production separate. Do not reinstall, reset the library, change script IDs, create triggers or create a new target for this upgrade.

## Before touching the script

1. Verify the [release history](https://github.com/Hemualla/daily-job-radar/tree/development/phase-3c1-resume-intelligence) and reviewed SHA. The implementation is [4a263a5](https://github.com/Hemualla/daily-job-radar/commit/4a263a50e80a2d7b670350f8f28845c7875ce85c). Later documentation commits change the branch tip. Run `python3 deployment/automation/prepare.py multi FULL_REVIEWED_SHA` in a trusted clean checkout. Stop on drift or a failed check. The approved package for this build has SHA-256 `500ba35e9b83c63c72fa1aaebe4a08e13878aa6e86c5768707caf16f59b42335`.
2. After approval, use the current Phase 3C library's Start → Export private library. Keep the JSON and original files separately in protected private storage. Verify locally that the export opens and contains seven records at revision 14, or reconcile any newer edits first. Keep a separate private Sheet backup. Copies may have different IDs and document properties, so do not assume a copied bound project will work. Preserve the original document. Close other sessions.
3. Reuse the owner's existing private directory, desktop.json and multi.json. Do not share them. Download the pinned updater separately. Keep both earlier updaters intact.

~~~sh
cd "$HOME/.daily-job-radar"
umask 077
curl --fail --silent --show-error https://raw.githubusercontent.com/Hemualla/daily-job-radar/4a263a50e80a2d7b670350f8f28845c7875ce85c/deployment/automation/owner.py -o owner3c1.py
python3 -I -c 'import hashlib,pathlib,sys
sys.exit(hashlib.sha256(pathlib.Path("owner3c1.py").read_bytes()).hexdigest() != "bf852b66bbcdd3525100c1feaa40b2e3fb382f4e7aeec03086444c040780de2d")'
~~~

Stop on any failure. Inspect the file before running it.

## Source approval and manifest

Run `python3 -I owner3c1.py check multi` and verify the expected private bound project. The uploader still uses script.projects, the same interactive flow, backup, typed challenge, readback and version verification. It requires the existing V8 manifest with spreadsheets.currentonly and script.container.ui. The only optional addition supported is the existing Advanced Drive v3 service and drive.file scope. No runtime scope change is required. Source upload preserves the manifest. No Gmail, triggers, external AI, billing or broader Drive grant.

Only proceed with the previously verified multi bundle (SHA-256 `949d89d3ddf86eac189d6d6778e2aeb08108d752df9d1c7c01950a071a73ded6`). The utility accepts that exact source or an identical new release. It can also install into a blank stub, so stop if the preview shows an empty or new target here. Any other changes, including line-ending drift, require review. Never replace an edited project blindly.

Enter the reviewed full branch-tip SHA printed by the successful builder when prompted by read. Use the separately pinned utility filename.

~~~sh
read -r release
python3 -I owner3c1.py deploy multi "$release" 500ba35e9b83c63c72fa1aaebe4a08e13878aa6e86c5768707caf16f59b42335
~~~

Check the new backup handle, project title, target suffixes, Code change and unchanged manifest before typing the exact challenge. Confirm the private verified receipt and numbered Google version. A source receipt proves no user-data behavior.

## Owner acceptance after upgrade

1. Reload the desktop bound Sheet. Open **Job Radar pilot → Résumé library**. Verify seven existing records and revision 14 before making changes. Stop on any discrepancy. Opening alone must not write.
2. Choose **Re-analyze existing resumes**. Check before and after roles for the cloud, security and AI/ML versions, inspect possible suggestions and reject unwanted changes by clearing their checkboxes. Cancel first and verify no revision change. Applying requires confirmation and a verified backup. Only incomplete documents need targeted replacement. Stored text supports domain recomputation without uploading PDFs. The action does not replace corrected fields or re-extract text from binaries.
3. Verify names, preferences, version history, corrections, original links and previous confirmations. Repeat analysis to confirm unchanged results are skipped. Check the matrix and review selected domains. Use Edit to make the desired role primary or remove a tag.
4. Check the empty selection explanation, partial selection, a deferred conflict and a reviewed common value. Verify the final included facts and provenance. Only when satisfied choose **Confirm profile and reviewed resumes**. Reopen and verify persistence.
5. If Drive was already authorized, verify private ownership and compare a downloaded test original. Attach only an exact matching file. If unavailable, retain originals locally. Optional activation is a separate owner decision following the Advanced Drive v3 and drive.file section in the [earlier manifest guide](PHASE_3C_DEPLOYMENT.md). Do not rerun its installer or change grants for this upgrade.
6. For less distracting storage, select a blank non-storage tab before opening the menu. Never move or edit internal ranges. Hidden tabs remain accessible to spreadsheet editors.

## User-data recovery

After interruption reload to inspect the current revision before retrying. Under Import → Privacy, export and recovery, export current work before restoring. **Restore before last analysis** restores the prior verified snapshot. **Restore before upgrade** restores the first saved baseline. Both require explicit confirmation, identical record, version and original reference sets and no current processing checkpoints. Revision counters advance to prevent stale saves. Failure before pointer publication leaves the previous snapshot active. Do not attempt to force a rejected restore. Reconcile changes using the external backup in a separate disposable recovery environment. JSON import into an empty library produces unconfirmed copies without original links.

Backups in G–I include private fields and remain after normal deletes. They do not contain original file bytes. The first snapshot is retained and later analysis snapshots rotate. Google revision history and downloaded exports have independent retention. Treat the entire document as private.

## Source rollback

If reverting to 3C, first export newer work and restore the pre-upgrade user data while 3C.1 can still read both layouts. Verify the baseline. Old code cannot save all new review metadata. Then run `python3 -I owner3c1.py rollback multi BACKUP_HANDLE` with the original source backup handle, inspect the plan and approve only if unchanged. Follow [failed-write diagnosis](DEPLOYMENT_ROLLBACK.md) for ambiguous state. Source rollback does not restore user data or original files.
