---
title: Architecture Decision Records Index
type: index
tags: [docs, adr, architecture, decisions]
---

# Architecture Decision Records (`docs/adr/`)

Compact, user-approved 1-3-1 records capturing material, hard-to-reverse architectural choices for the TypeScript Context Factory. Every ADR follows [`templates/ADR.md`](../../templates/ADR.md) (≤ 80 lines) and is created via the [`adr`](../../skills/productivity/adr/SKILL.md) skill.

## Decision Log

| ID         | Title                                                                                      | Status     | ADR                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `ADR-0001` | Modular UI/UX Skill Architecture & `DESIGN.md` Enforcement                                 | `accepted` | [`ADR-0001-ui-ux-design-system-architecture.md`](./ADR-0001-ui-ux-design-system-architecture.md)                                   |
| `ADR-0002` | Mandatory Grill Stop-Gates, Context State Tracking & Core Agent Alignment                  | `accepted` | [`ADR-0002-workflow-grill-gates-and-agent-alignment.md`](./ADR-0002-workflow-grill-gates-and-agent-alignment.md)                   |
| `ADR-0003` | Remove `app/` CLI Package for Zero-Build Native-TS `scripts/` & Daily CI                   | `accepted` | [`ADR-0003-scripts-automation-and-cli-removal.md`](./ADR-0003-scripts-automation-and-cli-removal.md)                               |
| `ADR-0004` | Autonomous Post-Plan Delivery Pipeline (`execute → test → review → ship`)                  | `accepted` | [`ADR-0004-autonomous-post-plan-delivery-pipeline.md`](./ADR-0004-autonomous-post-plan-delivery-pipeline.md)                       |
| `ADR-0005` | Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules                           | `accepted` | [`ADR-0005-hybrid-prisma-kysely-database-rules.md`](./ADR-0005-hybrid-prisma-kysely-database-rules.md)                             |
| `ADR-0006` | Dual-Surface API Documentation Standard (OpenAPI/Scalar + `docs/api/`)                     | `accepted` | [`ADR-0006-dual-surface-api-documentation-standard.md`](./ADR-0006-dual-surface-api-documentation-standard.md)                     |
| `ADR-0007` | Dynamic README Index Discovery, Link Validation & Completeness Enforcement                 | `accepted` | [`ADR-0007-readme-index-graph-and-completeness-validation.md`](./ADR-0007-readme-index-graph-and-completeness-validation.md)       |
| `ADR-0008` | Deterministic On-Demand Context Routing, Split Agent Consultation & Mechanical Gate Checks | `accepted` | [`ADR-0008-deterministic-context-routing-and-graph-contracts.md`](./ADR-0008-deterministic-context-routing-and-graph-contracts.md) |
| `ADR-0009` | Active-Branch Context Reuse, Turborepo `@packages` Rule & Failure-Sensitivity Test Rigor   | `accepted` | [`ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](./ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)       |

| `ADR-0010` | Visible Agent Sources and Generated Skill Targets | `accepted` | [`ADR-0010-visible-agent-sources-and-generated-skill-targets.md`](./ADR-0010-visible-agent-sources-and-generated-skill-targets.md) |
| `ADR-0011` | Typed Layout Manifest and Release Packaging | `accepted` | [`ADR-0011-typed-layout-manifest-and-release-packaging.md`](./ADR-0011-typed-layout-manifest-and-release-packaging.md) |

<!-- factory-index:start -->

### Generated coverage links

- [`ADR-0001-ui-ux-design-system-architecture.md`](ADR-0001-ui-ux-design-system-architecture.md)
- [`ADR-0002-workflow-grill-gates-and-agent-alignment.md`](ADR-0002-workflow-grill-gates-and-agent-alignment.md)
- [`ADR-0003-scripts-automation-and-cli-removal.md`](ADR-0003-scripts-automation-and-cli-removal.md)
- [`ADR-0004-autonomous-post-plan-delivery-pipeline.md`](ADR-0004-autonomous-post-plan-delivery-pipeline.md)
- [`ADR-0005-hybrid-prisma-kysely-database-rules.md`](ADR-0005-hybrid-prisma-kysely-database-rules.md)
- [`ADR-0006-dual-surface-api-documentation-standard.md`](ADR-0006-dual-surface-api-documentation-standard.md)
- [`ADR-0007-readme-index-graph-and-completeness-validation.md`](ADR-0007-readme-index-graph-and-completeness-validation.md)
- [`ADR-0008-deterministic-context-routing-and-graph-contracts.md`](ADR-0008-deterministic-context-routing-and-graph-contracts.md)
- [`ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md`](ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)
- [`ADR-0010-visible-agent-sources-and-generated-skill-targets.md`](ADR-0010-visible-agent-sources-and-generated-skill-targets.md)
- [`ADR-0011-typed-layout-manifest-and-release-packaging.md`](ADR-0011-typed-layout-manifest-and-release-packaging.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`docs/README.md`](../README.md)
- **Live Registry:** [`docs/context/CONTEXT-MAP.md`](../context/CONTEXT-MAP.md) (every `accepted` ADR must be linked there per `ADR-0007`)
- **Authoring Skill & Rule:** [`adr`](../../skills/productivity/adr/SKILL.md), [`rules/global/1-3-1-rule.md`](../../rules/global/1-3-1-rule.md), and [`templates/ADR.md`](../../templates/ADR.md)
