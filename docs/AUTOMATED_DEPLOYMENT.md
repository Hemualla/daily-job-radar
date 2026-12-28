# Updating Daily Job Radar from GitHub

For **Phase 3C.1** use the [in-place upgrade guide](PHASE_3C1_UPGRADE.md) with the existing multi target. Earlier setup and fresh-target instructions below describe earlier releases.

**Phase 3C** uses a separately pinned [multi release procedure](PHASE_3C_DEPLOYMENT.md). The instructions below apply to the historical Phase 3B utility and checkout only. Do not reuse the original pilot target.

Phase 3B updates editable Apps Script HEAD and saves a numbered Google version. It neither publishes a web app nor executes the uploaded script. The [isolated package](PHASE_3B_DEPLOYMENT.md) remains the first target. Its manual copy instructions are optional.

## Method selection

| Option | Fit for this project |
| --- | --- |
| [Apps Script REST API](https://developers.google.com/apps-script/api/reference/rest/v1/projects/updateContent) with user OAuth | Supports exact file inspection, complete replacement, readback and versioning. A caller must implement safe review and backups. |
| [Google clasp](https://developers.google.com/apps-script/guides/clasp) | Supports login, pull, push and versioning. Would require installing Node tooling on the owner's side and wrapping whole-project pushes with the same preservation, approval and verification checks. |
| [Manual GitHub Actions](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) | Dispatch can gate a build. A hosted Google write would require a trusted runner and credential handoff or storage. Dispatch alone cannot approve the fetched target's actual changes. No workflow or secrets added. |
| **Owner utility using REST plus Codex Cloud build** | Selected. Public source and disposable tests stay in Cloud. The owner uses a browser and Python standard library only for releases. Private source backups and Google access stay on the owner's device. |

Use the free Workspace Standard tier within quotas. No paid runners, server, card, billing activation or persistent computer. A trusted Linux or macOS desktop with Python 3.10+ and a graphical browser is needed during authorization and deployment. See [setup](GOOGLE_AUTHENTICATION.md), [security](DEPLOYMENT_SECURITY.md) and [recovery](DEPLOYMENT_ROLLBACK.md).

## Each release

1. Review the diff, including generated files, build scripts and tests, on Hemualla/daily-job-radar at development/phase-3b-deployment. Select the approved **40-character lowercase SHA** of its current tip. Never run an unreviewed PR checkout. Use a clean Codex workspace with Git, Node 20+, Python 3.10+, Python Playwright and ReportLab, and /usr/bin/chromium.
2. From the trusted checkout run the following, substituting the reviewed SHA. Use pilot first.

```sh
python3 deployment/automation/prepare.py pilot FULL_COMMIT_SHA
```

The builder fetches the canonical GitHub branch into a temporary repository, requires the exact SHA, checks out detached, rebuilds and checks both packages, checks tracked differences, runs the unit and browser suites and validates the selected bundle. A failure stops the release. Correct the source and generated artifacts in GitHub and review again. Never substitute a locally computed digest to skip a failed build.

3. After a successful build, compare the printed SHA with the reviewed SHA. In the private owner directory run the single printed command, shaped like this.

```sh
cd "$HOME/.daily-job-radar"
python3 -I owner.py deploy pilot FULL_COMMIT_SHA BUILD_SHA256
```

The utility checks the public GitHub ref, downloads deployment/pilot/Code.gs at the exact commit and verifies its SHA-256 and structure before OAuth. If the branch moved or GitHub returns stale data, stop and confirm the current ref before rebuilding. For a separately authorized complete installation use full in both commands and a separate full.json and bound project. That selects root Code.gs. Never switch an isolated pilot into a full installation.

4. Sign in locally. Review the verified backup handle, package, commit, title, ID suffixes, file changes and proposed project hash. Confirm the target has no active triggers or concurrent editors. The project hash includes the manifest and retained files so differs from the bundle digest. Type the exact displayed challenge only to approve. Any other response cancels.
5. Expect a verified HEAD, version number and private receipt. Unchanged source skips the write and version. For errors or interruptions follow the recovery guide. Running the onboarding pilot or enabling discovery is a separate decision.

For another development branch, review a change to the shared BRANCH constant in owner.py and distribute a newly reviewed utility pin and checksum. Never accept an arbitrary repository, ref, workflow artifact or API endpoint from a pull request.
