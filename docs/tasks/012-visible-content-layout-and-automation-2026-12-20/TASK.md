---
title: "Visible Content Layout & First-Wave Automation"
type: task
task_id: "012"
status: done
created: "2026-12-20"
context_brief: "../../context/visible-content-layout-and-automation-2026-12-20/CONTEXT.md"
target_branch: "main"
task_branch: "feat/012-visible-content-layout-and-automation"
base_commit: "f6365a62dd87711dc81a3478871e5eded32ae100"
tags: [task, refactor, automation]
---

# 012: Visible Content Layout & First-Wave Automation

> **Token Budget:** Execution roadmap only. Link the ready context and accepted ADRs; do not duplicate their rationale.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/visible-content-layout-and-automation-2026-12-20/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0010`](../../adr/ADR-0010-visible-agent-sources-and-generated-skill-targets.md), [`ADR-0011`](../../adr/ADR-0011-typed-layout-manifest-and-release-packaging.md)
- **Governing Rules & Principles:** [naming conventions](../../../rules/global/naming-conventions.md), [module and imports](../../../rules/typescript/common/module-and-imports.md), [pragmatic design](../../../rules/typescript/common/pragmatic-design.md), [runtime validation](../../../rules/typescript/common/runtime-validation.md), [error handling](../../../rules/typescript/common/error-handling.md), [type safety](../../../rules/typescript/common/type-safety.md), [KISS](../../../principles/kiss.md), [single responsibility](../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                            |
| ------------- | ------------------------------------------------ |
| Target Branch | `main`                                           |
| Task Branch   | `feat/012-visible-content-layout-and-automation` |
| Base Commit   | `f6365a62dd87711dc81a3478871e5eded32ae100`       |

## 3. Phases

| Phase | File                                                                                         | Goal                                              | Depends On | Verification                                                               | Status |
| ----- | -------------------------------------------------------------------------------------------- | ------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-layout-manifest-and-source-migration.md`](./01-layout-manifest-and-source-migration.md) | Centralize paths and migrate authored roots       | `—`        | `pnpm typecheck && pnpm validate:strict && pnpm format:check`              | `done` |
| `02`  | [`02-marked-index-sync.md`](./02-marked-index-sync.md)                                       | Sync only generated README sections               | `01`       | `pnpm typecheck && pnpm validate:strict && pnpm format:check`              | `done` |
| `03`  | [`03-new-scaffolding.md`](./03-new-scaffolding.md)                                           | Scaffold five artifact types and register indexes | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |
| `04`  | [`04-opt-in-git-hooks.md`](./04-opt-in-git-hooks.md)                                         | Add explicit local hook installation and checks   | `01`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- The path migration touches many links and validators; the shared layout manifest and strict graph validation must move together.
- Generated Codex and Antigravity skills must remain at `.agents/skills/` while authored agent definitions move to `agents/`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/012-visible-content-layout-and-automation`)
- [x] User approved phase breakdown before `execute` starts (`2026-12-20`: “continue”)
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, tests)
- [ ] Ready to open PR from `feat/012-visible-content-layout-and-automation` into `main`
