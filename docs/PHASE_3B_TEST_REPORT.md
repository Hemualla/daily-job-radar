# Phase 3B automation evidence · 28 December 2026 IST

The [original isolated package](PHASE_3B_DEPLOYMENT.md) at e67123e is unchanged. The [automation implementation](https://github.com/Hemualla/daily-job-radar/commit/ba83b2ab73dae2497873e672ffdb2deed2b05030) was tested against the public GitHub branch.

| Check | Result |
| --- | --- |
| Fresh GitHub checkout, both builders and reproducibility checks | Passed. Pilot 750760 bytes. |
| Public GitHub ref and immutable raw download through owner.py | Both bundles matched local bytes and SHA-256. |
| Node regression suites including Phase 2 engine and Phase 3 onboarding | 54 passed |
| Python probe regressions | 10 passed |
| Deployment tests | 14 passed |
| Headless Chromium with synthetic resumes | Passed on full and pilot builds including invalid files, narrow layouts, navigation, HTML safety and mock save. |

The 78 tests include simulated API behavior. Coverage includes invalid targets, artifact and SHA gates, exact manifest and additional files, backup readback, backup failure, cancellation, concurrent edits, rejection, lost response, quota failure, mismatched version, no-op, verified deployment, rollback, damaged backup, drift, missing credentials and endpoint selection. A real local loopback callback rejected a foreign state. Browser authorization and token exchange were simulated.

Reproduce on the reviewed current branch tip with the [release command](AUTOMATED_DEPLOYMENT.md). Run only the deployment suite with `python3 deployment/automation/test_automation.py`.

**No live Google deployment.** The Cloud proxy rejected the script.googleapis.com discovery connection with CONNECT 403. No owner desktop OAuth grant, validated private target or live approval was available. API setup, tenant eligibility, Google source normalization, actual writes, version creation and rollback remain unverified on Google. No schedules activated. The next gate is the [owner check](GOOGLE_AUTHENTICATION.md), then explicit isolated approval.
