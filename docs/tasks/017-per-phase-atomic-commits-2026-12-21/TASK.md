---
title: "Per-Phase Atomic Commits & Grouped PR Workflow"
type: task
task_id: "017"
status: in-progress # draft | approved | in-progress | done
created: "2026-12-21"
context_brief: "../../context/per-phase-atomic-commits-2026-12-21/CONTEXT.md"
target_branch: "main"
task_branch: "feat/017-per-phase-atomic-commits"
base_commit: "f7201a9"
tags: [task, workflow, git, commits, pr]
---

# 017: Per-Phase Atomic Commits & Grouped PR Workflow

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/per-phase-atomic-commits-2026-12-21/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0017`](../../adr/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md)
- **Governing Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                               |
| ------------- | ----------------------------------- |
| Target Branch | `main`                              |
| Task Branch   | `feat/017-per-phase-atomic-commits` |
| Base Commit   | `f7201a9`                           |

## 3. Phases

| Phase | File                                                                                   | Goal                                                                        | Depends On | Verification                                                               | Commit    | Status    |
| ----- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | --------- | --------- |
| `01`  | [`01-templates-and-commit-rule.md`](./01-templates-and-commit-rule.md)                 | Update `TASK.md`, `PHASE.md`, `PR.md` templates & `git-commit.md` rule      | `—`        | `pnpm validate:strict && pnpm format:check`                                | `0f5b0a1` | `done`    |
| `02`  | [`02-workflow-skills-per-phase-commits.md`](./02-workflow-skills-per-phase-commits.md) | Update `plan`, `execute`, `test`, `review`, `ship`, & `handoff.md` skills   | `01`       | `pnpm validate:strict && pnpm format:check`                                | `—`       | `done`    |
| `03`  | [`03-agents-guides-and-index-sync.md`](./03-agents-guides-and-index-sync.md)           | Align `architect-agent`, `pr-agent`, `README.md`, `workflow-guide.md`, sync | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `—`       | `planned` |

## 4. Risks & Blockers

- Preserve the user's unrelated uncommitted edit in `docs/guide/architecture-and-relationships.md` (`text` → `mermaid`) by staging only explicit per-phase paths (`git add <files>`, never `git add -A`).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/017-per-phase-atomic-commits`)
- [x] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `main`
