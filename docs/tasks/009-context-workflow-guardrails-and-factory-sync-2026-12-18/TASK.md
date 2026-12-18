---
title: "Context Workflow Guardrails & Factory Sync Hardening"
type: task
task_id: "009"
status: done # draft | approved | in-progress | done
created: "2026-12-18"
context_brief: "../../context/context-workflow-guardrails-and-factory-sync-2026-12-18/CONTEXT.md"
target_branch: "main"
task_branch: "feat/009-context-workflow-guardrails-and-factory-sync"
base_commit: "692e61f"
tags: [task, workflow, guardrails, sync, validation]
---

# 009: Context Workflow Guardrails & Factory Sync Hardening

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/context-workflow-guardrails-and-factory-sync-2026-12-18/CONTEXT.md)
- **Accepted ADRs:** None required
- **Governing Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md)

## 2. Branch Allocation

| Field         | Value                                                   |
| ------------- | ------------------------------------------------------- |
| Target Branch | `main`                                                  |
| Task Branch   | `feat/009-context-workflow-guardrails-and-factory-sync` |
| Base Commit   | `692e61f`                                               |

## 3. Phases

| Phase | File                                                                                                       | Goal                                                                   | Depends On | Verification                                                               | Status |
| ----- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-root-agent-instructions-and-link-validation.md`](./01-root-agent-instructions-and-link-validation.md) | Add root `AGENTS.md`/`CLAUDE.md` & validate relative links             | `—`        | `pnpm typecheck && pnpm test && pnpm validate:strict`                      | `done` |
| `02`  | [`02-factory-sync-placeholders-and-skill-gates.md`](./02-factory-sync-placeholders-and-skill-gates.md)     | Resolve `<factory>/` on sync, tighten 4 workflow skills & add tests    | `01`       | `pnpm typecheck && pnpm test && pnpm validate:strict`                      | `done` |
| `03`  | [`03-guides-readme-sync-and-verification.md`](./03-guides-readme-sync-and-verification.md)                 | Update host snippet in `submodule-setup.md`, sync READMEs & verify all | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Keep `AGENTS.md` lean and free of duplicated `.rules/` prose so it stays well within client rule budgets (e.g., Antigravity's 24 KB/file and 20k-token aggregate rules budget).
- Relative link validation for root agent files must not break `validate.ts` if a downstream copy omits optional `CLAUDE.md`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/009-context-workflow-guardrails-and-factory-sync`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm format:check`)
- [x] Ready to open PR from `feat/009-context-workflow-guardrails-and-factory-sync` into `main`
