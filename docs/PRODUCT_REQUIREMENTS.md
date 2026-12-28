# Product contract

Daily Job Radar is a personal career intelligence and application assistant for India-focused job seekers, including eligible international remote roles. Help the user decide which legitimate opening to pursue, why they qualify, which résumé to attach and whom they may contact. See the [master roadmap](MASTER_ROADMAP.md) and [requirement register](FEATURE_CHECKLIST.md).

## Success measure

Compare equal time windows and resource budgets. Count distinct, relevant, accessible opportunities with a working original application path. Report uncertain eligibility, publication coverage, duplicates, stale listings, time to discovery, useful sourced contacts and agreement with user résumé choices separately. Review a sample for legitimacy and relevance. Neither registry size nor raw posting count measures success. Universal coverage is infeasible.

## Invariants across releases

- **SAFE-01.** ₹0 additional expenditure. No compulsory card, billing, UPI mandate, mandatory trial, paid API, paid AI, always-on personal computer or metered overage. Stop on quota exhaustion. Where an integration fails these constraints, offer a smaller rotation, private manual import, local rules or a source link. Disclose limitations before adoption.
- **SAFE-02.** The user reviews evidence and submits every application and sends every recruiter communication personally. No fabricated contacts, achievements or eligibility. Personal notifications remain separate.
- **SAFE-03.** GitHub is authoritative for code. Each installation owns private Sheets, Drive data, credentials, quota and cloud execution. Codex supports development only. No résumé content in public artifacts. Preserve user corrections, historical application versions and owner-approved deployments.
- Keep provider adapters, parsing, decision rules, display and storage replaceable. When a service is unavailable, expose stale or incomplete data and leave unrelated functionality usable. Prefer a reliable direct vacancy over copies. Optional capabilities must disable cleanly.
