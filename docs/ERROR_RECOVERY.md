# Reading Radar health

| Observation | Action |
|---|---|
| Pending or Partial | Check On and group, cursor and capacity. Allow another run. |
| Healthy or Slow | Last page completed. Slow indicates a list fetch exceeding four seconds. Verify detail coverage separately. |
| Disabled | Check selection, group and personal-use gate. Removed configuration is retained as disabled history. |
| Invalid configuration or Unsupported | Correct duplicate employers, malformed URLs, unsupported platforms, settings or board slugs. HTTP 400, 401, 403 and 404 normally wait at least a day. Access denials suspend that provider within the cooldown. Respect restrictions. |
| Rate limited | HTTP 429 pauses the provider. Respect Retry-After seconds or HTTP dates even when longer than the normal delay. |
| Temporarily unavailable | Network errors, 408, 5xx, empty bodies, malformed JSON, missing required fields and schema failures preserve prior records. Inspect Last issue. |
| Cached · check link | Last attempt failed, older observation, partial coverage or missing presence. Verify manually. Stale rows stay out of Today. |

Retries occur on subsequent eligible runs. One attempt per failing board per run, exponential delay from one minute up to six hours plus under 30 seconds jitter. No tight retry loop. Page drift, repetition and cursor limits abandon the incomplete cycle and start a new generation from zero without closing jobs. Do not clear the health tab.

If a storage write fails, stop the scan and inspect Apps Script Executions, permissions, available cells and reserved tabs. Fix the cause before refreshing. A successful data flush with failed checkpoint replays the page. Runtime log writes can also fail. An interrupted run can leave views older than the stored data. For corrupt or missing rows restore a private backup. Concurrent invocations skip rather than queue. If budget is exhausted allow the accounting window to reset. Use stopRadar to suspend work during investigation.
