# One-time owner setup

For **Phase 3C.1** use the [in-place upgrade guide](PHASE_3C1_UPGRADE.md) with the existing multi target. Earlier setup and fresh-target instructions below describe earlier releases.

For Phase 3C keep this original owner setup separate and follow the [multi runbook](PHASE_3C_DEPLOYMENT.md) for the new pin, target and optional runtime consent.

Use a private desktop account with Python 3.10+ on Linux or macOS. No pip, clasp, GitHub login or background service is needed on that device. Keep credentials and identifiers off GitHub, Codex and chat.

1. In [Google Cloud Console](https://console.cloud.google.com/projectcreate) select or create a dedicated unbilled project for the OAuth client. Enable [Google Apps Script API](https://console.cloud.google.com/apis/library/script.googleapis.com) in that project. Use [Standard tier](https://developers.google.com/workspace/guides/quota-pricing) only. Decline trials and stop if billing or a card is required. No change to the bound script's associated Cloud project is needed for source management.
2. As the owner, turn on **Google Apps Script API** in [Apps Script user settings](https://script.google.com/home/usersettings). Both switches matter. See [Google's enablement instructions](https://developers.google.com/apps-script/api/how-tos/enable).
3. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), select Get started if prompted. Under Branding enter an app name, your support email and developer contact. For personal use select External, keep Testing and add only your Google account under Audience → Test users. An eligible organization can use Internal subject to admin policy. In Data Access → Add or remove scopes add only `https://www.googleapis.com/auth/script.projects`. Save. See [consent setup](https://developers.google.com/workspace/guides/configure-oauth-consent).
4. Clients → Create client → Desktop app. Name it, create and download the client JSON. Use a dedicated client. See [Google Python quickstart](https://developers.google.com/apps-script/api/quickstart/python) and [desktop authorization](https://developers.google.com/identity/protocols/oauth2/native-app). Do not run a sample that saves tokens.
5. Create the private directory outside Git and cloud sync. Download this reviewed, pinned utility. Compare the hash before executing and inspect the file.

```sh
umask 077
mkdir -p "$HOME/.daily-job-radar"
chmod 700 "$HOME/.daily-job-radar"
cd "$HOME/.daily-job-radar"
curl --fail --silent --show-error https://raw.githubusercontent.com/Hemualla/daily-job-radar/ba83b2ab73dae2497873e672ffdb2deed2b05030/deployment/automation/owner.py -o owner.py
python3 -I -c 'import hashlib,pathlib; print(hashlib.sha256(pathlib.Path("owner.py").read_bytes()).hexdigest())'
```

Expected SHA-256 is `94cbf29a9c6d7406720f7bacc51e2d860075d7f86b63dc23e859b5af157d7496`. Move the client JSON here as desktop.json. Do not paste its contents into a terminal. Remove extra copies securely.

6. Create a blank private Google Sheet. Open Extensions → Apps Script, name the bound project and ensure V8 is enabled under Project Settings. Leave its default Code.gs and manifest in place. Use an account with edit access. Create pilot.json with a local plain-text editor in the same private directory. Replace the placeholders locally with the Script ID from Project Settings, the spreadsheet ID between /d/ and /edit in the Sheet URL, and the exact Apps Script title.

```json
{"kind":"pilot","scriptId":"RAW_SCRIPT_ID","parentId":"RAW_SPREADSHEET_ID","title":"Daily Job Radar Pilot"}
```

7. Check access without writing to Google.

```sh
chmod 600 desktop.json pilot.json
python3 -I owner.py check pilot
```

Choose the owner account in the browser and confirm the app and permission. The local callback waits up to three minutes. Expect the project title, file count and current hash. The check uses the same permission as deployment. If denied, verify both API switches, test user, account access, admin restrictions and target values. Never bypass a security warning for an unfamiliar app. A separate approved full installation requires its own full.json with kind full, distinct IDs and title, mode 600 and check full.

## Minimum grant

The single writable projects scope covers [metadata](https://developers.google.com/apps-script/api/reference/rest/v1/projects/get), [source reads](https://developers.google.com/apps-script/api/reference/rest/v1/projects/getContent), [updates](https://developers.google.com/apps-script/api/reference/rest/v1/projects/updateContent) and [version creation](https://developers.google.com/apps-script/api/reference/rest/v1/projects.versions/create). Read-only access cannot upload. This is broad access to the account's script projects. Target checks are local safeguards. No separate Drive, Sheets, Gmail, trigger or script.deployments scope is requested. Executing the installed application has its own consent requirements.

Each command opens browser authorization. No offline access is requested. To discontinue access remove the grant under [Google Account connections](https://myaccount.google.com/connections), disable the dedicated client and optionally turn off the personal API switch if no other tools need it.
