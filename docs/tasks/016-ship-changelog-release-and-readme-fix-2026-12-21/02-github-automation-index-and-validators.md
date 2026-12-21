---
title: "Rename .github/README.md to .github/AUTOMATION.md & Update Validators"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/016-ship-changelog-release-and-readme-fix"
base_commit: "6a97734"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, scripts, validators, github]
---

# Phase 02: Rename `.github/README.md` → `.github/AUTOMATION.md` & Update Validators

## Objective

- Eliminate GitHub's homepage README shadowing by renaming `.github/README.md` to `.github/AUTOMATION.md`, updating `layout.ts`, index discovery, index sync, and `index-integrity.ts` (adding a regression check that forbids `.github/README.md`), adding `"CHANGELOG.md"` to `FACTORY_LAYOUT.releaseEntries`, and locking behavior with unit tests.

## Prerequisites

- Phase 01 (`01-changelog-template-and-ship-workflow.md`) completed.
- Active branch must match `feat/016-ship-changelog-release-and-readme-fix` before editing files.

## Scope & Files

- **In Scope:**
  - `.github/README.md` → `.github/AUTOMATION.md` (rename via `git mv`).
  - `scripts/lib/config/layout.ts` — add `githubIndex: ".github/AUTOMATION.md"` and `"CHANGELOG.md"` to `releaseEntries`.
  - `scripts/lib/loaders/document-discovery.ts` — require `FACTORY_LAYOUT.githubIndex` instead of `.github/README.md` and include `.github/AUTOMATION.md` in `listIndexReadmes`.
  - `scripts/lib/loaders/index-targets.ts` — link `FACTORY_LAYOUT.githubIndex` from root `README.md` and register `.github/` targets under `FACTORY_LAYOUT.githubIndex`.
  - `scripts/lib/sync/index-sync.ts` — summarize `FACTORY_LAYOUT.githubIndex` using its intro prose just like `*/README.md`.
  - `scripts/lib/validators/index-integrity.ts` — add explicit regression check failing validation if `.github/README.md` exists (prevents GitHub homepage shadowing).
  - `scripts/tests/index-integrity.test.ts` & `scripts/tests/graph-and-index-sync.test.ts` — unit tests covering `.github/README.md` rejection and `.github/AUTOMATION.md` indexing/summarization.
- **Out of Scope:**
  - Root `README.md` prose refresh & guide links (Phase 03), `.github/workflows/release.yml` (non-goal).
- **Applicable Rules & Principles:** [`rules/typescript/common/type-safety.md`](../../../rules/typescript/common/type-safety.md), [`rules/typescript/common/pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md), [`rules/typescript/common/error-handling.md`](../../../rules/typescript/common/error-handling.md), [`principles/kiss.md`](../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md).

## Tasks

- [x] 02.1 — Rename `.github/README.md` → `.github/AUTOMATION.md`.
- [x] 02.2 — Update `layout.ts`, `document-discovery.ts`, `index-targets.ts`, `index-sync.ts`, and `index-integrity.ts` (including `.github/README.md` forbidden guard).
- [x] 02.3 — Add unit tests verifying `.github/README.md` is flagged as an error and `.github/AUTOMATION.md` is discovered and summarized cleanly.

## Verification

- **Checks:** `pnpm typecheck && pnpm test`
- **Test Cases:** `validateIndexGraph` fails when `.github/README.md` exists (GitHub homepage shadowing guard); passes when `.github/AUTOMATION.md` exists; `renderIndexTable` extracts `.github/AUTOMATION.md` intro prose cleanly.

## Risks & Rollback

- Temporarily breaks cross-links pointing to `.github/README.md` in `scripts/README.md` and `docs/guide/*.md` until Phase 03 updates them in the same run; rollback via `git checkout -- .github/ scripts/`.
