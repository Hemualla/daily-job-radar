# Phase 3B · Isolated onboarding installation

The [pilot-only installation file](../deployment/pilot/Code.gs) is for a **new blank private spreadsheet**. It includes the same local PDF, DOCX, TXT and paste wizard as Phase 3. It leaves out job fetching, application management, external mail services and scheduler controls. This test does not require publishing a web app, connecting a GitHub account to Google, enabling billing or configuring an API key.

## Owner-run check

1. Create a [new blank Sheet](https://sheets.new) on desktop. Leave all cells empty. Keep production, the previous discovery pilot and any saved profiles separate.
2. For a newly authorized test use the [pilot release procedure](AUTOMATED_DEPLOYMENT.md). Keep the full application separate. For the existing version 1 pilot skip installation and open the bound Sheet.
3. Reload the Sheet and choose **Job Radar pilot → Check installation**. Review the actual consent screen. The script is bound to the current document and uses spreadsheet, UI, document properties and locking services. If asked for job-fetch, email or trigger privileges, stop and verify the project and file. The check displays a toast and does not initialize storage or log private fields.
4. Choose **Job Radar pilot → Open or resume onboarding** in the bound Sheet. The owner reported a context error from direct editor invocation and success from Sheets. See [Google dialogs](https://developers.google.com/apps-script/guides/dialogs).
5. Select **Import résumé first** and paste this synthetic sample.

~~~text
Example Candidate
Education
B.Tech in Computing | Example University | 2027
Skills
Python, SQL, K8s
Projects
Warehouse | Apache Spark, SQL
• Processed 1000 records
~~~

6. Review the proposed year and skills. Check that K8s maps to Kubernetes. Correct a field and enable a domain with title keywords. Save a draft, close and reopen. Check the correction and step survived.
7. Review and confirm the profile. Reopen and run **Check installation**. Expect version 1 and no draft. Edit, confirm a second version and test rollback. The check validates the structure of saved state. Verify displayed fields yourself.
8. Try a synthetic text PDF and DOCX on your device. If a browser restriction blocks local PDF processing, paste text instead. See [supported formats](RESUME_PARSER.md). If the dialog cannot open, the menu includes the [starter form](ONBOARDING.md) for a fresh pilot without an existing draft or saved profile.

Do not place real personal data into a shared test Sheet. The [profile privacy](PROFILE_PRIVACY.md) and [retention](PROFILE_STORAGE.md) rules still apply. To remove test data use Save & manage → Export, import, rollback and reset. Type RESET and confirm. This clears the app's profile data. Google version history and exports can persist. Keep production separate even after a successful test.

## Verification record · 28 December 2026 IST

Branch development/phase-3b-deployment started at d39d900. The full application and its source modules remain unchanged. The pilot builder selects the necessary Phase 3 functions, enforces pilot mode on all profile calls and embeds the existing wizard and PDF.js license. No new runtime dependencies.

From the repository root run

~~~sh
node build.cjs --check
node deployment/build.cjs
node deployment/build.cjs --check
node --test test.cjs tests/*.test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python -m unittest experiments.test_probes
python tests/browser_profile.py
python tests/browser_profile.py deployment/pilot/Code.gs
~~~

54 Node and 10 Python unit tests passed. Four pilot-specific tests cover forbidden service dependencies, exact dialog equality, existing document rejection including direct RPC calls, resume and confirmation with discovery locked off, and the sheet-only form. Both browser runs passed in Chromium using a simulated Google bridge. The earlier matching and capacity scripts and pinned employer recount completed. No Google document was accessed or modified. See [subsequent owner evidence](PROGRESS.md) for live delivery and dialog launch. Extraction and durable writes still require validation.
