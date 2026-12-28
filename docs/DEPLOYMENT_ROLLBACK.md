# Recovering a source release

Every proposed change creates a private UTC timestamp and random handle under ~/.daily-job-radar. Keep the handle printed **before approval**. backup.json stores the target, all prior files, prior and proposed project fingerprints and the prior commit when known. It is flushed and reread before the prompt. Cancellation leaves the backup.

## After failure

Stop other edits and keep schedules off. From the owner directory run `python3 -I owner.py check pilot`. Compare the current hash privately with beforeHash and afterHash in that release's backup.json.

| Observation | Action |
| --- | --- |
| previous / beforeHash | Original source is present. No restore needed. Resolve the error before a fresh release. |
| proposed / afterHash | Upload took effect even if verification or version creation failed. Inspect Google's Project History. Restore with the command below if reverting. An unchanged retry creates no version or success receipt. |
| unknown | Reconnect and reauthorize for a read-only check before deciding. Never replay a timed-out write blindly. |
| different | Preserve current source independently and reconcile with collaborators in the editor. Automated rollback refuses to overwrite unrelated changes. Never edit the backup to bypass this check. |

pending.json records intent and remains after completion. verified.json confirms the HEAD and numbered snapshot matched the expected files. failed.json records failure stage and observed state when available. A pending record alone can indicate interruption or a pre-write conflict. Treat it as unconfirmed. A lost response may hide a successful write or version creation. Check [Google limits](https://developers.google.com/apps-script/guides/services/quotas) before release, including 200 versions per script. A version error can occur after HEAD changes.

## Restore

Use the original release handle, replacing BACKUP_HANDLE locally. For a full project substitute full.

```sh
cd "$HOME/.daily-job-radar"
python3 -I owner.py rollback pilot BACKUP_HANDLE
```

The utility checks the target, backup integrity and live afterHash, backs up today's state, then shows the proposed changes. Confirm only the displayed ROLLBACK challenge. It restores all prior source including the original manifest, verifies HEAD and a new numbered version, and records a receipt. An unknown prior Git commit remains null. Keep the new handle to undo the rollback if necessary. If verification fails use the same diagnostic table with the new handle. This cannot undo Sheet edits, external effects, authorizations, triggers or published deployments.
