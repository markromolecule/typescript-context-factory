---
title: "Ship Changelog & Opt-In Release Tagging + Root README Fix"
type: task
task_id: "016"
status: done # draft | approved | in-progress | done
created: "2026-12-21"
context_brief: "../../context/ship-changelog-release-and-readme-fix-2026-12-21/CONTEXT.md"
target_branch: "main"
task_branch: "feat/016-ship-changelog-release-and-readme-fix"
base_commit: "6a97734"
tags: [task, ship, changelog, release, readme]
---

# 016: `/ship` Changelog & Opt-In Release Tagging + Root `README.md` Fix

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/ship-changelog-release-and-readme-fix-2026-12-21/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0016`](../../adr/ADR-0016-ship-changelog-release-tagging-and-github-index.md)
- **Governing Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`rules/typescript/common/type-safety.md`](../../../rules/typescript/common/type-safety.md), [`rules/typescript/common/pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md), [`principles/kiss.md`](../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                            |
| ------------- | ------------------------------------------------ |
| Target Branch | `main`                                           |
| Task Branch   | `feat/016-ship-changelog-release-and-readme-fix` |
| Base Commit   | `6a97734`                                        |

## 3. Phases

| Phase | File                                                                                             | Goal                                                                           | Depends On | Verification                                                               | Status |
| ----- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-changelog-template-and-ship-workflow.md`](./01-changelog-template-and-ship-workflow.md)     | Add `templates/CHANGELOG.md`, root `CHANGELOG.md`, & two-mode `/ship` contract | `—`        | `wc -l skills/productivity/ship/SKILL.md && pnpm format:check`             | `done` |
| `02`  | [`02-github-automation-index-and-validators.md`](./02-github-automation-index-and-validators.md) | Rename `.github/README.md` → `.github/AUTOMATION.md`, update scripts & tests   | `01`       | `pnpm typecheck && pnpm test`                                              | `done` |
| `03`  | [`03-root-readme-guides-and-index-sync.md`](./03-root-readme-guides-and-index-sync.md)           | Refresh root `README.md`, update guides/links, sync indexes & full validation  | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Renaming `.github/README.md` → `.github/AUTOMATION.md` touches `document-discovery.ts`, `index-targets.ts`, `index-sync.ts`, `index-integrity.ts`, and cross-links; Phase 02 adds unit tests and Phase 03 validates the entire repo graph strictly.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/016-ship-changelog-release-and-readme-fix`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, tests)
- [x] Ready to open PR from `feat/016-ship-changelog-release-and-readme-fix` into `main`
