# Architecture review · 28 December 2026 IST

### Phase 3C.1

[Analysis](../multi/analysis.js) runs in the dialog and inside the locked reanalysis operation. [Views](../multi/views.js) separate rendering from [interaction](../multi/ui.js). The shared [model](../multi/model.js) computes preview and approved facts from scoped selections. Current storage remains in place. For planned 3D evaluate a private landing surface or ordinary non-storage tab as the active view. Hiding internal tabs is cosmetic. Retain document access control, private backups and independent cloud execution. No deployment or Sheet layout changes here.

## Phase 3C implementation

The [multi target](PHASE_3C_REPORT.md) derives from the previous isolated artifact and adds multi/model.js, store.gs and a browser view. It uses the existing parser with additional bounds. The Advanced Drive adapter creates owner-only root files with app properties instead of relying on a shared folder. Deployment remains separate. The following review describes the earlier architecture and roadmap.

Keep the bound Apps Script and private Sheets design for a measured personal workload. [Original alternatives](https://github.com/Hemualla/daily-job-radar/blob/072b701faf4f1f3caab614b09b4be8c169d804f0/docs/ARCHITECTURE.md) and [capacity evidence](TECHNICAL_LIMITATIONS.md) explain the choice. No independent hosted Python scheduler has cleared all free and privacy constraints.

## Current boundaries

| Boundary | Code and responsibility | Constraint |
|---|---|---|
| Build and release | build.cjs assembles apps_script and onboarding assets. deployment/build.cjs selects the isolated wizard and PilotMenu. [Owner utility](AUTOMATED_DEPLOYMENT.md) backs up and replaces reviewed source. | One bundle per document. Publishing source does not migrate data. |
| Onboarding | onboarding/files.js and parser.js extract in browser. wizard.js sends reviewed structured fields to ProfileModel and ProfileStore. | Single input, four profile slots, no original file vault. |
| Collection | SourceManager, EmployerRegistry, Transport, provider modules, JobCollector and JobNormalizer | Serial requests, some full payloads, bounded details and per-page checkpoints. |
| State | Identity, History and Storage persist posting keys, evidence and checkpoints. Scheduler uses locks and estimated reservations. | Full cache reads and retained historical keys limit growth. |
| Decisions and UI | Matching, Results, Dashboard and Outreach use legacy scoring, optional confirmed profile mapping, manual drafts and tracking. | No per-résumé comparison or complete eligibility model. |

## Proposed evolution

1. **Separate private storage.** Phase 3C writes owner-selected originals to a private Drive folder using file-specific access if verified. Store indices, facts and confirmation pointers in Sheets. Keep old profile slots intact. [Model and migration](DATA_MODEL.md) define ownership and rollback.
2. **Separate collection from enrichment.** A due-source queue emits a canonical posting key, revision and evidence. Commit a page before advancing the cursor. Queue detail, quality, matching and drafting as independent jobs keyed by stage, entity, input hash and rules version. Persist leases and retry time, reclaim expired work and quarantine permanent failures. Never put a résumé in an outbound job query.
3. **Bound cost.** Keep a compact hot index of IDs, digests, timestamps and partition offsets. Partition by month and source, batch range reads, cache parsed descriptions and résumé versions by hash plus parser revision. Recompute only affected pairs. Keep archives outside the active grid when authorized. Compression is optional for cold payloads after measuring CPU and restore cost. Cache eviction must be safe.
4. **Render independently.** Join current snapshots into dashboard views. Show freshness and last successful run. Keep applications, confirmed profile revisions and user corrections outside disposable views. Failures in enrichment cannot suppress a valid direct link.
5. **Schedule adaptively.** Respect provider budgets and measure time before starting another page. Reserve capacity for overdue and newly approved sources. Pause lower-value work first. Keep email, notifications and browser assistance separately authorized and removable.

## Reference review

Rechecked the public [Career Ops](https://github.com/career-ops-hq/career-ops) and [FreeHire](https://github.com/strelov1/freehire) READMEs on 28 December 2026. License findings below refer to the pinned audits. Recheck the exact revision before reuse.

| Reference | Reuse today | Useful direction | Exclusions |
|---|---|---|---|
| [Career Ops audit](CAREER_OPS_ANALYSIS.md) | Attributed reduced PayPay India and Pippin Technologies India metadata, census and selective registry import | Board validation, provenance, manual application review | Whole database ingestion, local daemon, model-dependent agents and browser pipelines |
| [FreeHire audit](FREEHIRE_ANALYSIS.md) | Optional personal India search adapter, disabled by default | Canonical roles, heading-based requirements, lifecycle evidence | Hosted data redistribution, private enrichment, paid contact services and persistent multi-service backend |

Neither upstream codebase is vendored. Both pinned code licenses are MIT. Preserve copyright and permission notices for substantial copies. Career Ops registry uses CC BY 4.0 with contribution-specific notices. Credit creators, link the license and identify changes. API terms and underlying vacancy rights remain separate. Review [licensing](LICENSING.md) before sharing, including PDF.js Apache 2.0 and the repository's unresolved distribution license.
