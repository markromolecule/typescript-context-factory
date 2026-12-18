---
title: "DB & DevOps Agents, Hybrid Prisma/Kysely Rules & API Documentation Standard"
type: task
task_id: "005"
status: done # draft | approved | in-progress | done
created: "2026-12-18"
context_brief: "../../context/db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md"
target_branch: "main"
task_branch: "feat/005-db-devops-agents-and-api-docs"
base_commit: "10af652"
tags: [task, agents, database, prisma, kysely, devops, api-docs]
---

# 005: DB & DevOps Agents, Hybrid Prisma/Kysely Rules & API Documentation Standard

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0005`](../../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md), [`ADR-0006`](../../adr/ADR-0006-dual-surface-api-documentation-standard.md)
- **Governing Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/interface-segregation.md`](../../../.principles/interface-segregation.md), [`.principles/dependency-inversion.md`](../../../.principles/dependency-inversion.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/law-of-demeter-tell-dont-ask.md`](../../../.principles/law-of-demeter-tell-dont-ask.md)

## 2. Branch Allocation

| Field         | Value                                    |
| ------------- | ---------------------------------------- |
| Target Branch | `main`                                   |
| Task Branch   | `feat/005-db-devops-agents-and-api-docs` |
| Base Commit   | `10af652`                                |

## 3. Phases

| Phase | File                                                                                                             | Goal                                                                             | Depends On | Verification                                                                                                 | Status |
| ----- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------ | ------ |
| `01`  | [`01-hybrid-prisma-kysely-database-rules.md`](./01-hybrid-prisma-kysely-database-rules.md)                       | Add `prisma-orm.md` & `kysely-queries.md`; reconcile existing DB rules           | `—`        | `pnpm validate:strict && pnpm format:check`                                                                  | `done` |
| `02`  | [`02-api-documentation-rule-and-workflow-wiring.md`](./02-api-documentation-rule-and-workflow-wiring.md)         | Add `api-documentation.md` (Scalar/Swagger + `docs/api/`) & wire `review`/`ship` | `01`       | `pnpm validate:strict && pnpm format:check`                                                                  | `done` |
| `03`  | [`03-db-and-devops-agent-configuration.md`](./03-db-and-devops-agent-configuration.md)                           | Configure `db-agent` & `devops-agent` (`AGENT.md`, `prompts/`, README)           | `01`, `02` | `pnpm validate:strict` (after Phase 04 bi-links) / schema check                                              | `done` |
| `04`  | [`04-bidirectional-skill-alignment-and-verification.md`](./04-bidirectional-skill-alignment-and-verification.md) | Wire bidirectional skill links (≤120 lines) & run full strict verification       | `03`       | `pnpm validate:strict && pnpm typecheck && pnpm format:check && pnpm sync-skills -- --targets all --dry-run` | `done` |

## 4. Risks & Blockers

- **Bidirectional cross-ref coupling:** `scripts/lib/validators/cross-references.ts` requires `AGENT.md` `skills:` and `SKILL.md` agent links to match simultaneously; Phase 03 & Phase 04 close the loop before full `validate:strict` passes.
- **`SKILL.md` 120-line budget:** Adding agent links in existing `SKILL.md` files must preserve `≤ 120` lines per `skill-integrity.ts`.
- **Local `node_modules`:** Dependencies must be installed (`pnpm install --frozen-lockfile`) before running `pnpm validate:strict` / `pnpm typecheck`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/005-db-devops-agents-and-api-docs`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm validate:strict`, `pnpm typecheck`, `pnpm format:check`)
- [x] Ready to open PR from `feat/005-db-devops-agents-and-api-docs` into `main`
