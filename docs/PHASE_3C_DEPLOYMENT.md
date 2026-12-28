# Isolated multi-résumé pilot · owner runbook

For **Phase 3C.1** use the [in-place upgrade guide](PHASE_3C1_UPGRADE.md) with the existing multi target. Earlier setup and fresh-target instructions below describe earlier releases.

**Prepared only. Wait for separate approval.** Leave the original version 1 pilot and production alone. Use synthetic documents first. Neither this release nor this guide runs a schedule.

## Build and verify

The [implementation pin](https://github.com/Hemualla/daily-job-radar/commit/729c5b93064e64cb1c3a37808327632b70d9e3dd) contains the reviewed utility and [generated file](../deployment/multi/Code.gs). Documentation may move the release tip. Review all commits from the implementation pin to the selected tip. In a clean Codex checkout of development/phase-3c-multi-resume run the following.

~~~sh
git fetch origin refs/heads/development/phase-3c-multi-resume
release=$(git rev-parse FETCH_HEAD)
git merge-base --is-ancestor 729c5b93064e64cb1c3a37808327632b70d9e3dd "$release"
git diff --exit-code 729c5b93064e64cb1c3a37808327632b70d9e3dd "$release" -- deployment multi onboarding apps_script tests Code.gs
python3 deployment/automation/prepare.py multi "$release"
~~~

Stop on any failure or unexpected SHA. Use the printed command only after comparing the full SHA with the approved release. The multi bundle SHA-256 for this implementation is `949d89d3ddf86eac189d6d6778e2aeb08108d752df9d1c7c01950a071a73ded6`. Re-review and repin for future code changes.

## Prepare a new target after approval

1. Create a **new, blank, unshared** Google Sheet owned by the tester in private My Drive. Do not place it under shared parents. Open Extensions → Apps Script. Name the project uniquely and leave the empty default Code.gs stub. Check that there are no installed triggers or other editors.
2. In Project Settings enable the manifest view. Privately save the current manifest. Review any differences. For the first test use V8 with exactly the following runtime fields, preserving unrelated safe settings. Do not apply to any existing installation.

~~~json
{
  "timeZone": "Asia/Kolkata",
  "runtimeVersion": "V8",
  "dependencies": {},
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets.currentonly",
    "https://www.googleapis.com/auth/script.container.ui"
  ]
}
~~~

3. For the optional original-file test use a second fresh test target or explicitly approve the manifest change on this disposable target. Enable [Advanced Drive service v3](https://developers.google.com/apps-script/advanced/drive) as Drive. For a standard Cloud project also enable Google Drive API in its associated project. Replace only the empty dependencies object with the following and append `https://www.googleapis.com/auth/drive.file` to oauthScopes. Review the consent screen again. Stop if broader Drive, Gmail, external fetch or trigger privileges appear. No billing or card. If unavailable retain the two-scope configuration and keep originals yourself.

~~~json
{"enabledAdvancedServices":[{"userSymbol":"Drive","serviceId":"drive","version":"v3"}]}
~~~

The [per-file scope](https://developers.google.com/drive/api/guides/api-specific-auth) is meant for app-created or explicitly chosen files. Actual Advanced Drive response fields, permission inspection and binary download behavior under that grant are unverified. Never widen the scope to bypass a failure.

## Owner release commands

Reuse the private desktop OAuth setup from [Google authentication](GOOGLE_AUTHENTICATION.md). Only the updater uses script.projects. Do not replace the original owner.py, pilot.json or desktop.json. In the existing private directory fetch the new version separately.

~~~sh
cd "$HOME/.daily-job-radar"
umask 077
curl --fail --silent --show-error https://raw.githubusercontent.com/Hemualla/daily-job-radar/729c5b93064e64cb1c3a37808327632b70d9e3dd/deployment/automation/owner.py -o owner3c.py
python3 -I -c 'import hashlib,pathlib,sys
sys.exit(hashlib.sha256(pathlib.Path("owner3c.py").read_bytes()).hexdigest() != "780df8416afac5d6f6fa5cfdadd383cd0acdfaf541ba8ad43d6fee430cdf044b")'
~~~

Stop on nonzero exit. Inspect the utility. With a private editor create multi.json using only the new project and bound spreadsheet IDs and exact title.

~~~json
{"kind":"multi","scriptId":"NEW_SCRIPT_ID","parentId":"NEW_SHEET_ID","title":"Daily Job Radar Multi Test"}
~~~

~~~sh
chmod 600 multi.json
python3 -I owner3c.py check multi
~~~

Check verifies metadata and HEAD. Deploy additionally validates the manifest before writing. Use the builder's command with **owner3c.py** as the filename. Enter the reviewed 40-character SHA locally.

~~~sh
read -r release
python3 -I owner3c.py deploy multi "$release" 949d89d3ddf86eac189d6d6778e2aeb08108d752df9d1c7c01950a071a73ded6
~~~

Verify the backup handle, title, ID suffixes, preserved manifest and source summary. Only the explicit challenge permits a write. Expect a private verified receipt with the Google version. Never retry a failed write blindly. Follow [failure diagnosis](DEPLOYMENT_ROLLBACK.md).

## Live acceptance still required

1. Reload the bound desktop Sheet and open **Job Radar pilot → Résumé library**. Verify private sharing. Confirm the original single-file wizard still opens separately from the menu. Avoid direct editor dialog launch.
2. Import three PDFs including a multi-column document, two DOCX including a table and two UTF-8 TXT together. Verify every source and correction, compare labelled facts, change domains, save and reopen. Add an eighth. Retry a failed item, reselect an interrupted one and check a renamed duplicate.
3. Confirm versions, defer conflicting dates, choose or correct contact details, review the master, edit preferences and confirm. Reopen and verify excluded claims stayed out. Replace a résumé, compare, switch versions, archive and restore. Cancel a deletion and delete only a disposable record.
4. In Drive mode verify each managed file is owned by the tester and has no other permissions. Download and compare SHA-256 with the local original. Check a denied operation, trash behavior and orphan recovery. If permission metadata or media readback fails, retain local originals and report the failed operation.
5. In another disposable copy create a single profile and draft first. Export before migration, inspect the migration preview, retain the private snapshot and confirm. Verify duplicate protection, draft and original wizard state. Check JSON restore in a new empty library. Do not import production data.
6. Record Google version, fixture counts, timings and failures without identifiers or personal text. Approval for further rollout is separate.

## Recovery

Download the JSON export and originals separately before changes. Preserve the private Sheet, v1 backup and script backup. For an interrupted save reload before retrying. Reselect the same file to finish a saved checkpoint. Check for Radar- files left in My Drive after interrupted uploads and restore trashed files if a deletion failed midway. Restore library JSON only into an empty installation. Reconfirm facts and keep original files separately. To return to schema 1 close the library and use the previous menu action. No v2 changes propagate backwards.

For approved source rollback run `python3 -I owner3c.py rollback multi BACKUP_HANDLE`. Confirm only after reviewing the new backup and preview. Recheck the manifest separately against the pre-setup copy. Source rollback cannot undo Sheet edits, grants or Drive file changes. The standalone installer keeps version 1 untouched.
