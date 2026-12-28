# Capacity and feasibility · reviewed 28 December 2026 IST

## Published facts

Official sources checked on the review date. Consumer account limits may change and other scripts share user quotas. Recheck before deployment.

| Source | Published constraint | Design consequence |
|---|---|---|
| [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas) | 6 min per execution, 90 min daily trigger runtime, 20,000 URL Fetch calls/day, 50 MB response/call. User quotas reset 24 hours after first request. | Reserve headroom for slow calls, partial pages, retries and other projects. |
| [Same quota table](https://developers.google.com/apps-script/guides/services/quotas) | 20 triggers/user/script, 200 versions/script, 9 KB per property value, 500 KB per store | One dispatcher, small checkpoints and deliberate releases. |
| [Drive file limits](https://support.google.com/drive/answer/37603?hl=en) | Sheets up to 20 million cells or 100 MB for created or converted spreadsheets | Track both grid allocation and payload growth. Practical query latency may bind first. |
| [Personal storage](https://support.google.com/drive/answer/6374270?hl=en) | Up to 15 GB shared across Drive, Gmail and Photos | Check available space before imports. Offer local export and selective cleanup. |
| [Workspace pricing](https://developers.google.com/workspace/guides/quota-pricing) | Standard tier enforces published limits without billing or card. Scaled tier outside scope. | Stop or defer work at quota. Never auto-upgrade. |
| [OAuth audience](https://support.google.com/cloud/answer/15549945?hl=en) and [token rules](https://developers.google.com/identity/protocols/oauth2) | External Testing generally permits up to 100 test users and seven-day authorizations for scopes beyond basic identity. Admin restrictions and verification may apply. | Interactive owner releases. Test actual runtime grants before scheduling or broader distribution. |
| [Source update](https://developers.google.com/apps-script/api/reference/rest/v1/projects/updateContent), [Apps Script scopes](https://developers.google.com/apps-script/concepts/scopes), [Drive scopes](https://developers.google.com/drive/api/guides/api-specific-auth) | Source replacement requires script.projects and sends the entire file set. drive.file grants limited access to app-created or user-selected files. | Deployment consent cannot substitute for a runtime Drive grant. Validate service and manifest separately. |

## Evidence versus estimates

The [Phase 2 pilot](PHASE_2_TEST_REPORT.md) measured 20 list requests, 9,384,935 bytes and 18,865 ms through the last flush once. It excluded full storage, per-version matching and sustained retries. The [scheduler](SCHEDULER.md) uses local estimates of 16,000 calls and 60 trigger minutes per 24 hours, up to 45 calls and 20 page attempts per run. These are internal controls.

**Illustrative calculations.** At 24 hourly runs the page budget permits at most 480 attempts and 1,080 calls before other constraints. Four hourly and sixteen four-hour boards need 192 daily list attempts if each has one page. At 60 seconds/run that would take 24 trigger minutes. At 180 seconds/run it would take 72, exceeding the internal budget. Even one daily request per 60,225 historical board URLs exceeds the consumer fetch quota. A seven-version comparison of 665 raw listings implies 4,655 pairs before master scoring. No throughput guarantee follows.

**Plan.** Measure p95 duration, bytes, grid growth and due backlog over repeated windows. Cap work by the smallest remaining call, time, storage and host allowance. Reduce cadence, skip optional details, rotate low-yield boards, batch and partition writes, and archive cold evidence before increasing load. If free resources are exhausted, surface stale data and allow manual links or export. Never delete applications or originals to make room automatically. See [current limitations](KNOWN_LIMITATIONS.md).
