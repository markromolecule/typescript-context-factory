---
title: "Factory Hardening, Anti-Bloat Refactor, Friction Automation & Standard TS Rules"
type: task
task_id: "013"
status: done
created: "2026-12-20"
context_brief: "../../context/factory-hardening-and-ts-standards-2026-12-20/CONTEXT.md"
target_branch: "main"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
tags: [task, refactor, automation, typescript-rules]
---

# 013: Factory Hardening, Anti-Bloat Refactor, Friction Automation & Standard TS Rules

> **Token Budget:** Execution roadmap only (≤ 70 lines). See `CONTEXT.md`, `ADR-0012`, and `ADR-0013` for rationale.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/factory-hardening-and-ts-standards-2026-12-20/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0012`](../../adr/ADR-0012-single-source-agents-and-graph-sync.md) · [`ADR-0013`](../../adr/ADR-0013-context-map-archival-and-scoped-routing.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md) · [`type-safety.md`](../../../rules/typescript/common/type-safety.md) · [`module-and-imports.md`](../../../rules/typescript/common/module-and-imports.md) · [`single-responsibility.md`](../../../principles/single-responsibility.md) · [`kiss.md`](../../../principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                         |
| ------------- | --------------------------------------------- |
| Target Branch | `main`                                        |
| Task Branch   | `feat/013-factory-hardening-and-ts-standards` |
| Base Commit   | `7e02357`                                     |

## 3. Phases

| Phase | File                                                                                                 | Goal                                                                            | Depends On   | Verification                                                                 | Status |
| ----- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------- | ------ |
| `01`  | [`01-srp-script-refactoring.md`](./01-srp-script-refactoring.md)                                     | Deep SRP decomposition of oversized `scripts/` modules preserving all contracts | `—`          | `pnpm typecheck && pnpm test`                                                | `done` |
| `02`  | [`02-single-source-agents-and-graph-sync.md`](./02-single-source-agents-and-graph-sync.md)           | Single-source `AGENT.md`, remove `HOME.md`, deduplicate READMEs, add graph sync | `01`         | `pnpm typecheck && pnpm test && pnpm sync:indexes`                           | `done` |
| `03`  | [`03-standard-ts-rules-and-precision-routing.md`](./03-standard-ts-rules-and-precision-routing.md)   | Add 3 core TS rules, trim bloated docs, fix typos/globs & principle fan-out     | `02`         | `pnpm typecheck && pnpm test && node scripts/resolve-context.ts --files ...` | `done` |
| `04`  | [`04-context-map-archival-and-release-hygiene.md`](./04-context-map-archival-and-release-hygiene.md) | Add `ARCHIVE.md` + archival script, archive 12 contexts, ship `docs/guide/`     | `01`         | `pnpm typecheck && pnpm test && pnpm check:staleness`                        | `done` |
| `05`  | [`05-agent-friction-automation-and-docs.md`](./05-agent-friction-automation-and-docs.md)             | Add `bootstrap-host.ts`, streamline `AGENTS.md`/`skills/`/`evals/`, sync guides | `02, 03, 04` | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`   | `done` |

## 4. Risks & Blockers

- Removing `agents/*/prompts/` and `docs/guide/HOME.md` touches validator invariants, scaffolding, and guide links; Phases 02 and 05 update every reference atomically and verify via `pnpm validate:strict`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/013-factory-hardening-and-ts-standards`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm validate:strict`)
- [x] Ready to open PR from `feat/013-factory-hardening-and-ts-standards` into `main`
