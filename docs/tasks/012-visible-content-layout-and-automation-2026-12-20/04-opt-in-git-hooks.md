---
title: "Opt-In Git Hooks"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/012-visible-content-layout-and-automation"
base_commit: "f6365a62dd87711dc81a3478871e5eded32ae100"
status: done
created: "2026-12-20"
tags: [task, phase, git-hooks]
---

# Phase 04: Opt-In Git Hooks

## Objective

- Add explicit hook installation and fast commit checks using existing gate helpers.

## Prerequisites

- Phase `01` completed; active branch must match `feat/012-visible-content-layout-and-automation`.

## Scope & Files

- **In Scope:**
  - `.githooks/commit-msg` and `.githooks/pre-commit`.
  - Explicit `pnpm hooks:install` command and package documentation; do not install hooks during `pnpm install`.
  - Reuse existing Conventional Commit and secret-filename checks; format staged files and run strict validation when authored content or indexes change.
- **Out of Scope:**
  - Network access, full CI in every commit hook, forced hook bypasses, or automatic hook installation.
- **Applicable Rules & Principles:** [git commits](../../../rules/global/git-commit.md), [error handling](../../../rules/typescript/common/error-handling.md), [KISS](../../../principles/kiss.md), [single responsibility](../../../principles/single-responsibility.md)

## Tasks

- [x] `04.01` — Add an explicit installer that configures the repository hook path and reports the resulting setting.
- [x] `04.02` — Wire commit-message validation and staged secret, format, and conditional strict-validation checks.
- [x] `04.03` — Document opt-in installation and verify allowed commits pass while each rejected case stops before commit.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` — passed (35 tests; 82 docs).
- **Test Cases:** Conventional and invalid commit subjects; safe and secret filenames; formatted and unformatted staged files; content changes trigger strict validation; ordinary changes skip it.

## Risks & Rollback

- Git hooks are local opt-in behavior; installer output must make configuration clear and leave ordinary dependency installation unchanged.
