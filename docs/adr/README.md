---
title: Architecture Decision Records Index
type: index
tags: [docs, adr, architecture, decisions]
---

# Architecture Decision Records (`docs/adr/`)

Compact, user-approved 1-3-1 records capturing material, hard-to-reverse architectural choices for the TypeScript Context Factory. Every ADR follows [`templates/ADR.md`](../../templates/ADR.md) (≤ 80 lines) and is created via [`adr`](../../skills/productivity/adr/SKILL.md).

## Decision Log

<!-- factory-index:start -->

| Entry                                                                                                                            | Summary                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`ADR-0001-ui-ux-design-system-architecture.md`](ADR-0001-ui-ux-design-system-architecture.md)                                   | Modular UI/UX Skill Architecture & DESIGN.md Enforcement Contract                                     |
| [`ADR-0002-workflow-grill-gates-and-agent-alignment.md`](ADR-0002-workflow-grill-gates-and-agent-alignment.md)                   | Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment                             |
| [`ADR-0003-scripts-automation-and-cli-removal.md`](ADR-0003-scripts-automation-and-cli-removal.md)                               | Remove app/ CLI Package in Favor of Zero-Build Native-TS Scripts & Daily Cron CI                      |
| [`ADR-0004-autonomous-post-plan-delivery-pipeline.md`](ADR-0004-autonomous-post-plan-delivery-pipeline.md)                       | Autonomous Post-Plan Delivery Pipeline (execute -> test -> review -> ship)                            |
| [`ADR-0005-hybrid-prisma-kysely-database-rules.md`](ADR-0005-hybrid-prisma-kysely-database-rules.md)                             | Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules                                      |
| [`ADR-0006-dual-surface-api-documentation-standard.md`](ADR-0006-dual-surface-api-documentation-standard.md)                     | Dual-Surface API Documentation Standard (OpenAPI/Scalar + Organized docs/api/)                        |
| [`ADR-0007-readme-index-graph-and-completeness-validation.md`](ADR-0007-readme-index-graph-and-completeness-validation.md)       | Dynamic README Index Discovery, Link Validation & Completeness Enforcement                            |
| [`ADR-0008-deterministic-context-routing-and-graph-contracts.md`](ADR-0008-deterministic-context-routing-and-graph-contracts.md) | Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks            |
| [`ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)       | Active-Branch Context Reuse, Dedicated Turborepo Shared-Package Rule & Failure-Sensitivity Test Rigor |
| [`ADR-0010-visible-agent-sources-and-generated-skill-targets.md`](ADR-0010-visible-agent-sources-and-generated-skill-targets.md) | Visible Agent Sources and Generated Skill Targets                                                     |
| [`ADR-0011-typed-layout-manifest-and-release-packaging.md`](ADR-0011-typed-layout-manifest-and-release-packaging.md)             | Typed Layout Manifest and Release Packaging                                                           |
| [`ADR-0012-single-source-agents-and-graph-sync.md`](ADR-0012-single-source-agents-and-graph-sync.md)                             | Single-Source Agents, Deduplicated Indexes, and Automated Graph Sync                                  |
| [`ADR-0013-context-map-archival-and-scoped-routing.md`](ADR-0013-context-map-archival-and-scoped-routing.md)                     | Context Map Archival Lifecycle, Unified TS Rules, and Precision Routing                               |
| [`ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md`](ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md)                         | Dedicated pr-agent and Zero-Script Automated PR/CI Verification Loop in ship                          |
| [`ADR-0015-ui-ux-external-source-routing-and-design-grill.md`](ADR-0015-ui-ux-external-source-routing-and-design-grill.md)       | Hybrid External UI/UX Source Routing & Mandatory DESIGN.md Grill Contract                             |
| [`ADR-0016-ship-changelog-release-tagging-and-github-index.md`](ADR-0016-ship-changelog-release-tagging-and-github-index.md)     | Two-Mode Ship Changelog & Opt-In Release Tagging + .github/AUTOMATION.md Index                        |
| [`ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md`](ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md)     | Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Pre-PR Review Gate                                |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`docs/README.md`](../README.md)
- **Live Registry:** [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md)
- **Authoring Skill & Rule:** [`adr`](../../skills/productivity/adr/SKILL.md), [`rules/global/1-3-1-rule.md`](../../rules/global/1-3-1-rule.md), and [`templates/ADR.md`](../../templates/ADR.md)
