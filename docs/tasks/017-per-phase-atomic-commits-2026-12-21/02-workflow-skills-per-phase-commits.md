---
title: "Update Workflow Skills for Per-Phase Atomic Commits & Pre-PR Review Gate"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/017-per-phase-atomic-commits"
base_commit: "f7201a9"
status: planned # planned | in-progress | done
commit: ""
created: "2026-12-21"
tags: [task, phase, skills, execute, ship]
---

# Phase 02: Update Workflow Skills for Per-Phase Atomic Commits & Pre-PR Review Gate

## Objective

- Update `plan`, `execute`, `test`, `review`, `ship` (`SKILL.md` + `pr-workflow.md`), `execute/agents/openai.yaml`, and `context/references/handoff.md` to enforce hook-safe phase slicing, per-phase atomic Conventional Commits, focused post-phase commits, a default `⏸` Pre-PR Review Gate, and grouped PR authoring.

## Prerequisites

- Phase 01 (`01-templates-and-commit-rule.md`) completed and committed.
- Active branch must match `feat/017-per-phase-atomic-commits` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/plan/SKILL.md` (≤ 120 lines) — require independently committable, hook-passing phases; clarify `TASK.md` approval modes (default Pre-PR Review Gate vs. explicit full auto-ship).
  - `skills/productivity/execute/SKILL.md` (≤ 120 lines) & `skills/productivity/execute/agents/openai.yaml` — optional `docs(plan)` commit before Phase 01; 1 scoped Conventional Commit per verified phase recording commit SHA in `TASK.md`/`0k-*.md`; focused `/test`/`/review` commits if modified; default `⏸` Pre-PR Review Gate with Phase Commit table before `/ship` (skippable on explicit auto-ship opt-in).
  - `skills/engineering/test/SKILL.md` & `skills/engineering/review/SKILL.md` (≤ 120 lines) — commit newly added tests (`test(...)`) or review fixes (`fix(...)`/`refactor(...)`) atomically only when files change.
  - `skills/productivity/ship/SKILL.md` (≤ 120 lines) & `skills/productivity/ship/references/pr-workflow.md` — commit only remaining `/ship` docs/`CHANGELOG.md`/archive updates if dirty, audit all phase commits in `<base>..HEAD`, fill the **Phase Commits** table in `templates/PR.md`, and group all phase commits into 1 PR.
  - `skills/productivity/context/references/handoff.md` — align workflow diagram, stage table, and approval/Pre-PR Review Gate rules.
- **Out of Scope:**
  - `templates/` (Phase 01), `agents/` & root guides (Phase 03), and `scripts/` (non-goal).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [ ] 02.1 — Update `plan/SKILL.md`, `execute/SKILL.md`, and `execute/agents/openai.yaml`.
- [ ] 02.2 — Update `test/SKILL.md` and `review/SKILL.md` with atomic post-phase commit rules.
- [ ] 02.3 — Update `ship/SKILL.md`, `ship/references/pr-workflow.md`, and `context/references/handoff.md`.

## Verification

- **Checks:** `wc -l skills/productivity/plan/SKILL.md skills/productivity/execute/SKILL.md skills/productivity/ship/SKILL.md skills/engineering/test/SKILL.md skills/engineering/review/SKILL.md && pnpm format && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Every edited `SKILL.md` remains ≤ 120 lines; zero broken links; strict validation passes independently before committing Phase 02.

## Risks & Rollback

- Keep every `SKILL.md` well within `MAX_SKILL_LINES = 120` by putting detailed CLI steps in `pr-workflow.md` / `handoff.md`; rollback via `git revert <phase-02-sha>`.
