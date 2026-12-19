---
title: Context Map
type: context-map
updated: 2026-12-20
---

# Context Map

> **Token Budget:** Pointer index only (target ≤ 60 lines). Link to documents with 1-line summaries; never copy specs, ADRs, or source code here.

## Active Feature Contexts

| Feature                                        | Status  | Context Brief                                                                                                                                | Task Plan                                                                                 | Task Branch                                             | Owner Agent |
| ---------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- | ----------- |
| `ui-ux-agent-design-system`                    | `ready` | [`ui-ux-agent-design-system-2026-12-17/CONTEXT.md`](./ui-ux-agent-design-system-2026-12-17/CONTEXT.md)                                       | [`TASK.md`](../tasks/001-ui-ux-agent-design-system-2026-12-17/TASK.md)                    | `feat/001-ui-ux-agent-design-system`                    | `pm-agent`  |
| `grill-context-agent-alignment`                | `ready` | [`grill-context-agent-alignment-2026-12-17/CONTEXT.md`](./grill-context-agent-alignment-2026-12-17/CONTEXT.md)                               | [`TASK.md`](../tasks/002-grill-context-agent-alignment-2026-12-17/TASK.md)                | `feat/002-grill-context-agent-alignment`                | `pm-agent`  |
| `cli-cleanup-and-script-automation`            | `ready` | [`cli-cleanup-and-script-automation-2026-12-17/CONTEXT.md`](./cli-cleanup-and-script-automation-2026-12-17/CONTEXT.md)                       | [`TASK.md`](../tasks/003-cli-cleanup-and-script-automation-2026-12-17/TASK.md)            | `refactor/003-cli-cleanup-and-script-automation`        | `pm-agent`  |
| `autonomous-delivery-pipeline`                 | `ready` | [`autonomous-delivery-pipeline-2026-12-17/CONTEXT.md`](./autonomous-delivery-pipeline-2026-12-17/CONTEXT.md)                                 | [`TASK.md`](../tasks/004-autonomous-delivery-pipeline-2026-12-18/TASK.md)                 | `feat/004-autonomous-delivery-pipeline`                 | `pm-agent`  |
| `db-devops-agents-and-api-docs`                | `ready` | [`db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md`](./db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md)                               | [`TASK.md`](../tasks/005-db-devops-agents-and-api-docs-2026-12-18/TASK.md)                | `feat/005-db-devops-agents-and-api-docs`                | `pm-agent`  |
| `ship-conventional-commits-and-pr-title`       | `ready` | [`ship-conventional-commits-and-pr-title-2026-12-18/CONTEXT.md`](./ship-conventional-commits-and-pr-title-2026-12-18/CONTEXT.md)             | [`TASK.md`](../tasks/006-ship-conventional-pr-title-2026-12-18/TASK.md)                   | `fix/006-ship-conventional-pr-title`                    | `pm-agent`  |
| `readme-cross-links-and-submodule-guides`      | `ready` | [`readme-cross-links-and-submodule-guides-2026-12-18/CONTEXT.md`](./readme-cross-links-and-submodule-guides-2026-12-18/CONTEXT.md)           | [`TASK.md`](../tasks/007-readme-cross-links-and-submodule-guides-2026-12-18/TASK.md)      | `feat/007-readme-cross-links-and-submodule-guides`      | `pm-agent`  |
| `deterministic-routing-and-graph-hardening`    | `ready` | [`deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md`](./deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md)       | [`TASK.md`](../tasks/008-deterministic-routing-and-graph-hardening-2026-12-18/TASK.md)    | `feat/008-deterministic-routing-and-graph-hardening`    | `pm-agent`  |
| `context-workflow-guardrails-and-factory-sync` | `ready` | [`context-workflow-guardrails-and-factory-sync-2026-12-18/CONTEXT.md`](./context-workflow-guardrails-and-factory-sync-2026-12-18/CONTEXT.md) | [`TASK.md`](../tasks/009-context-workflow-guardrails-and-factory-sync-2026-12-18/TASK.md) | `feat/009-context-workflow-guardrails-and-factory-sync` | `pm-agent`  |
| `ts-rule-routing-and-awareness`                | `ready` | [`ts-rule-routing-and-awareness-2026-12-19/CONTEXT.md`](./ts-rule-routing-and-awareness-2026-12-19/CONTEXT.md)                               | [`TASK.md`](../tasks/010-ts-rule-routing-and-awareness-2026-12-19/TASK.md)                | `feat/010-ts-rule-routing-and-awareness`                | `pm-agent`  |
| `context-reuse-turborepo-and-test-rigor`       | `ready` | [`context-reuse-turborepo-and-test-rigor-2026-12-20/CONTEXT.md`](./context-reuse-turborepo-and-test-rigor-2026-12-20/CONTEXT.md)             | [`TASK.md`](../tasks/011-context-reuse-turborepo-and-test-rigor-2026-12-20/TASK.md)       | `feat/011-context-reuse-turborepo-and-test-rigor`       | `pm-agent`  |

## Architecture Decision Records (`docs/adr/`)

| ID         | Decision                                                                                   | Status     | ADR                                                                                                                                     | Related Feature                             |
| ---------- | ------------------------------------------------------------------------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `ADR-0001` | Modular UI/UX Skill Architecture & `DESIGN.md` Enforcement                                 | `accepted` | [`ADR-0001-ui-ux-design-system-architecture.md`](../adr/ADR-0001-ui-ux-design-system-architecture.md)                                   | `ui-ux-agent-design-system`                 |
| `ADR-0002` | Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment                  | `accepted` | [`ADR-0002-workflow-grill-gates-and-agent-alignment.md`](../adr/ADR-0002-workflow-grill-gates-and-agent-alignment.md)                   | `grill-context-agent-alignment`             |
| `ADR-0003` | Remove `app/` CLI Package for Zero-Build Native-TS `scripts/` & Daily CI                   | `accepted` | [`ADR-0003-scripts-automation-and-cli-removal.md`](../adr/ADR-0003-scripts-automation-and-cli-removal.md)                               | `cli-cleanup-and-script-automation`         |
| `ADR-0004` | Autonomous Post-Plan Delivery Pipeline (`execute -> test -> review -> ship`)               | `accepted` | [`ADR-0004-autonomous-post-plan-delivery-pipeline.md`](../adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md)                       | `autonomous-delivery-pipeline`              |
| `ADR-0005` | Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules                           | `accepted` | [`ADR-0005-hybrid-prisma-kysely-database-rules.md`](../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md)                             | `db-devops-agents-and-api-docs`             |
| `ADR-0006` | Dual-Surface API Documentation Standard (OpenAPI/Scalar + `docs/api/`)                     | `accepted` | [`ADR-0006-dual-surface-api-documentation-standard.md`](../adr/ADR-0006-dual-surface-api-documentation-standard.md)                     | `db-devops-agents-and-api-docs`             |
| `ADR-0007` | Dynamic README Index Discovery, Link Validation & Completeness Enforcement                 | `accepted` | [`ADR-0007-readme-index-graph-and-completeness-validation.md`](../adr/ADR-0007-readme-index-graph-and-completeness-validation.md)       | `readme-cross-links-and-submodule-guides`   |
| `ADR-0008` | Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks | `accepted` | [`ADR-0008-deterministic-context-routing-and-graph-contracts.md`](../adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md) | `deterministic-routing-and-graph-hardening` |
| `ADR-0009` | Active-Branch Context Reuse, Turborepo `@packages` Rule & Failure-Sensitivity Test Rigor   | `accepted` | [`ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](../adr/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)       | `context-reuse-turborepo-and-test-rigor`    |

## Key Codebase Pointers

| Boundary / Module      | Path                                                | Why It Matters                                                       |
| ---------------------- | --------------------------------------------------- | -------------------------------------------------------------------- |
| UI/UX Agent            | `.agents/ui-ux-agent/`                              | Target agent definition and prompt files (`AGENT.md`, `prompts/`).   |
| UI/UX Skill            | `.skills/engineering/ui-ux/`                        | Target skill creating `DESIGN.md` and enforcing anti-slop craft.     |
| Design System Template | `.templates/DESIGN.md`                              | Machine-readable template for web/mobile design tokens & standards.  |
| UI Styling Rules       | `.rules/typescript/ui/`                             | Existing frontend, feedback, overlay, form, and code-org UI rules.   |
| Validators & Schemas   | `scripts/lib/validators/`, `schemas/`               | Enforces 120-line `SKILL.md` cap, frontmatter schemas, and bi-links. |
| Maintenance Scripts    | `scripts/{validate,sync-skills,check-staleness}.ts` | Zero-build strict validation, staleness cron, and flat skill sync.   |
