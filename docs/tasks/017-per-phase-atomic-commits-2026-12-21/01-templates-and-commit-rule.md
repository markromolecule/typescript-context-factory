---
title: "Update TASK, PHASE, PR Templates & Git Commit Rule for Per-Phase Commits"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/017-per-phase-atomic-commits"
base_commit: "f7201a9"
status: planned # planned | in-progress | done
commit: ""
created: "2026-12-21"
tags: [task, phase, templates, git-commit]
---

# Phase 01: Update `TASK`, `PHASE`, `PR` Templates & `git-commit.md` Rule

## Objective

- Update `templates/TASK.md`, `templates/PHASE.md`, `templates/PR.md`, and `rules/global/git-commit.md` so per-phase commit SHAs, Phase-to-Commit PR review tables, and scoped hook-safe per-phase Conventional Commits are standardized and independently committable.

## Prerequisites

- None (first phase; optional initial `docs(plan)` commit created first on `task_branch`).
- Active branch must match `feat/017-per-phase-atomic-commits` before editing files.

## Scope & Files

- **In Scope:**
  - `templates/TASK.md` — add `Commit` column to the Phases table and Pre-PR Review Gate item in Section 5 (stay ≤ 70 lines).
  - `templates/PHASE.md` — add `commit: ""` frontmatter field and atomic commit note in Verification.
  - `templates/PR.md` — add **Phase Commits** table (`Phase | Commit | Summary`) for phase-by-phase review inside the grouped PR.
  - `rules/global/git-commit.md` — add **Per-Phase Atomic Commits & Grouped PRs** rule (explicit scoped staging, 1 hook-passing commit per verified phase, zero `--no-verify`, grouped PR).
- **Out of Scope:**
  - Workflow skills (`Phase 02`), agent specs & guides (`Phase 03`), and `docs/guide/architecture-and-relationships.md` (unrelated local user edit).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [ ] 01.1 — Update `templates/TASK.md` and `templates/PHASE.md` with per-phase commit SHA tracking.
- [ ] 01.2 — Add **Phase Commits** breakdown table to `templates/PR.md`.
- [ ] 01.3 — Document per-phase atomic commit & grouped-PR discipline in `rules/global/git-commit.md`.

## Verification

- **Checks:** `pnpm format && pnpm validate:strict && pnpm format:check`
- **Test Cases:** All 3 templates and `git-commit.md` pass strict schema/link/format checks independently; Phase 01 commits cleanly with scoped `git add` and zero `--no-verify`.

## Risks & Rollback

- Keep `templates/TASK.md` compact (≤ 70 lines); rollback via `git revert <phase-01-sha>`.
