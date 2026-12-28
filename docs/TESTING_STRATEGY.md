# Validation and evidence

Run [context and upgrade tests](../tests/intelligence.test.cjs) with the standard Node suite. [Held-out evaluation](../tests/evaluation.test.cjs) reports exact denominators and abstentions. Do not tune to this set. Collect a new holdout for any future model revision. Run python3 tests/browser_library.py against the rebuilt artifact. Pass docs/screens31 only when refreshing synthetic screenshots. See [results](PHASE_3C1_REPORT.md).

For [Phase 3C](PHASE_3C_REPORT.md) also run `node multi/build.cjs --check`, `python3 tests/browser_profile.py deployment/multi/Code.gs` and `python3 tests/browser_library.py`. Supply an output directory as the last argument to the library test only to regenerate synthetic screenshots.

Use the [checklist](FEATURE_CHECKLIST.md) test and acceptance columns for each change. Record commit, environment, fixture set, failures, limits and evidence source in the handoff. A build proves source reproducibility. A simulated bridge proves controlled behavior. A deployed version proves source delivery. Only observed behavior supports live verification, and owner acceptance requires a separate decision.

## Offline regression from repository root

Use Node 24, Python 3.12, Playwright, Chromium at /usr/bin/chromium and ReportLab. The final recount requires the external [pinned registry](EMPLOYER_REGISTRY.md) snapshot. Replace the example path with its root.

~~~sh
node build.cjs --check
node deployment/build.cjs --check
node --test test.cjs tests/*.test.cjs experiments/audit.cjs experiments/cloud_execution/test.cjs
python3 -m unittest experiments.test_probes
python3 deployment/automation/test_automation.py
python3 tests/browser_profile.py Code.gs
python3 tests/browser_profile.py deployment/pilot/Code.gs
python3 -m experiments.matching.bench
python3 experiments/cloud_execution/capacity.py
python3 experiments/cloud_execution/capacity_1b.py
python3 experiments/employer_boards/registry.py ../career-ops
~~~

## Gates for future changes

- Check internal links, requirement IDs, permissions, diff scope, private data and attribution. Compare generated bundles against trusted sources. For documentation-only work use check mode and verify identical non-document Git trees.
- Test [Phase 3C fixtures](NEXT_PHASE.md) with expected facts by format and section. Report precision, recall, wrong assignments, unsupported claims and correction counts. Separate synthetic quality from any consented private evaluation.
- For matching compare top choice agreement, top-three recall, explanation coverage and eligibility false exclusions on held-out realistic and synthetic cases. Include missing facts, conflicting dates and hard constraints. Reject any missing-only automatic exclusion.
- Stress increasing partitions and backlog with fixtures. Record p95 elapsed time, calls, bytes and storage. Inject quota refusal, malformed pages, interruptions, simultaneous writers, secret-like markers, formula payloads, malicious instructions, stale revisions and lost write responses. Verify bounded retries, no lost user edits and no leaks.
- Before an authorized rollout verify migration and reversal on disposable copies, then test two independent installations. Use [approved deployment](AUTOMATED_DEPLOYMENT.md) only with separate authorization. Check source, manifest and version, then run owner-approved functional tests. Report pending checks explicitly. Public network probes, private Google tests and trigger activation are separate from offline regression.
