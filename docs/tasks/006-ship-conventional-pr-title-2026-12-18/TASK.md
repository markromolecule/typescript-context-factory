---
title: "Strict Conventional Commit & PR Title Enforcement in ship"
type: task
task_id: "006"
status: done # draft | approved | in-progress | done
created: "2026-12-18"
context_brief: "../../context/ship-conventional-commits-and-pr-title-2026-12-18/CONTEXT.md"
target_branch: "main"
task_branch: "fix/006-ship-conventional-pr-title"
base_commit: "95f00c1"
tags: [task, ship, git-commit, conventional-commits, pr-title]
---

# 006: Strict Conventional Commit & PR Title Enforcement in `ship`

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/ship-conventional-commits-and-pr-title-2026-12-18/CONTEXT.md)
- **Accepted ADRs:** `None`
- **Governing Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                |
| ------------- | ------------------------------------ |
| Target Branch | `main`                               |
| Task Branch   | `fix/006-ship-conventional-pr-title` |
| Base Commit   | `95f00c1`                            |

## 3. Phases

| Phase | File                                                                                       | Goal                                                                                    | Depends On | Verification                                                                                                                                         | Status |
| ----- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `01`  | [`01-git-commit-and-ship-enforcement.md`](./01-git-commit-and-ship-enforcement.md)         | Add PR Title section to `git-commit.md` and harden `ship/SKILL.md` (≤ 120 lines)        | `—`        | `node scripts/validate.ts --strict && wc -l .skills/productivity/ship/SKILL.md`                                                                      | `done` |
| `02`  | [`02-agent-workflow-eval-sync-and-verify.md`](./02-agent-workflow-eval-sync-and-verify.md) | Sync `plan`, `handoff`, `architect-agent`, `openai.yaml`, `eval.json` & run full checks | `01`       | `node scripts/validate.ts --strict && ./node_modules/.bin/tsc --noEmit && ./node_modules/.bin/prettier --check . && node scripts/check-staleness.ts` | `done` |

## 4. Risks & Blockers

- **`SKILL.md` 120-line budget:** Keep `.skills/productivity/ship/SKILL.md` concise (`≤ 120` lines) while making pre-push commit verification and PR title enforcement unambiguous.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`fix/006-ship-conventional-pr-title`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm validate:strict`, `pnpm typecheck`, `pnpm format:check`, `pnpm check:staleness`)
- [x] Ready to open Conventional Commit PR from `fix/006-ship-conventional-pr-title` into `main`
