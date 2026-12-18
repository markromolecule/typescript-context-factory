---
title: "Deterministic Context Routing, Graph Hardening & Mechanical Gates"
type: task
task_id: "008"
status: done # draft | approved | in-progress | done
created: "2026-12-18"
context_brief: "../../context/deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md"
target_branch: "main"
task_branch: "feat/008-deterministic-routing-and-graph-hardening"
base_commit: "be1d151"
tags: [task, routing, validation, sync, gates, testing]
---

# 008: Deterministic Context Routing, Graph Hardening & Mechanical Gates

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0008`](../../adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md)
- **Governing Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md)

## 2. Branch Allocation

| Field         | Value                                                |
| ------------- | ---------------------------------------------------- |
| Target Branch | `main`                                               |
| Task Branch   | `feat/008-deterministic-routing-and-graph-hardening` |
| Base Commit   | `be1d151`                                            |

## 3. Phases

| Phase | File                                                                                           | Goal                                                                               | Depends On | Verification                                                               | Status |
| ----- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-schema-agent-rules-and-principle-sync.md`](./01-schema-agent-rules-and-principle-sync.md) | Split `consultedSkills`, assign orphan rules, fix `alwaysApply` & principle bodies | `—`        | `pnpm validate:strict`                                                     | `done` |
| `02`  | [`02-graph-validators-and-sync-portability.md`](./02-graph-validators-and-sync-portability.md) | Harden `validate.ts` graph checks & make `sync-skills.ts` portable + `--clean`     | `01`       | `pnpm typecheck && pnpm validate:strict`                                   | `done` |
| `03`  | [`03-context-resolver-and-mechanical-gates.md`](./03-context-resolver-and-mechanical-gates.md) | Add `scripts/resolve-context.ts` & `scripts/check-gates.ts` + npm scripts          | `02`       | `pnpm typecheck && node scripts/resolve-context.ts --help`                 | `done` |
| `04`  | [`04-skill-wiring-tests-ci-and-docs-sync.md`](./04-skill-wiring-tests-ci-and-docs-sync.md)     | Wire skills + No-Echo, add `node:test` suite, update CI, READMEs & guides          | `03`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Splitting `skills` vs. `consultedSkills` must stay synchronized between `schemas/agent.schema.json`, all 5 `AGENT.md` files, and `cross-references.ts` so `validate:strict` stays green after Phase 01 and Phase 02.
- `sync-skills.ts --clean` must only prune paths tracked in its factory manifest so custom host skills inside `.claude/skills/` or `.agents/skills/` are never deleted.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/008-deterministic-routing-and-graph-hardening`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm format:check`)
- [x] Ready to open PR from `feat/008-deterministic-routing-and-graph-hardening` into `main`
