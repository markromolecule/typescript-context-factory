---
title: "Context & Plan Active-Branch Amend Mode"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/011-context-reuse-turborepo-and-test-rigor"
base_commit: "0333226"
status: done # planned | in-progress | done
created: "2026-12-20"
tags: [task, phase, workflow]
---

# Phase 01: Context & Plan Active-Branch Amend Mode

## Objective

- Add deterministic **New vs. Amend Mode** detection to `/context` and branch/task-folder reuse to `/plan` so mid-feature documentation and plan revisions stay on the active `<type>/<NNN>-<slug>` branch without creating duplicate contexts or nested branches.

## Prerequisites

- None (`TASK.md` approved by user).
- Active branch must match `feat/011-context-reuse-turborepo-and-test-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/productivity/context/SKILL.md` — Add Step 0/1 active-branch & `CONTEXT-MAP.md` check (default to Amend Mode on unmerged active `<type>/<NNN>-<slug>` branch, announce `Amending active context on <branch>`, allow user override for "new feature"); keep ≤ 120 lines.
  - `.skills/productivity/context/references/handoff.md` — Document Amend Mode re-entry and in-place re-plan contract without duplicate branch creation.
  - `.skills/productivity/plan/SKILL.md` — Add Re-plan / Amend Mode in Steps 2 & 4 (reuse existing `task_branch`, `target_branch`, `base_commit`, and `<task#>` folder; keep `done` phases untouched; revise/append remaining phases); keep ≤ 120 lines.
  - `.skills/productivity/plan/references/branching.md` — Add explicit New Branch vs. Reuse Active Branch decision procedure plus guard warning when `HEAD` is on an already-merged or unrelated feature branch instead of nesting branches.
- **Out of Scope:**
  - `.rules/typescript/` monorepo rules (Phase 02) and `/test` + `/review` skills (Phase 03).
  - `scripts/check-gates.ts` CLI changes (existing branch-matching gate already enforces `HEAD === task_branch`).
- **Applicable Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `01.1` — Update `.skills/productivity/context/SKILL.md` and `references/handoff.md` with New vs. Amend Mode detection and in-place delta grilling/ADR flow.
- [x] `01.2` — Update `.skills/productivity/plan/SKILL.md` and `references/branching.md` with active-branch reuse, locked `done` phases on re-plan, and merged/non-base branch nesting guard.
- [x] `01.3` — Verify every modified `SKILL.md` stays ≤ 120 lines and all relative cross-links validate cleanly.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm `skill-integrity.ts` and `cross-references.ts` report 0 errors; manually verify all 4 branch cases (base branch new feature, unmerged active branch amend, unmerged active branch explicit "new feature" override, merged/stale feature branch guard) are unambiguously covered.

## Risks & Rollback

- Exceeding the 120-line `SKILL.md` cap: push procedural branch-decision details into `references/branching.md` and `references/handoff.md` so both `SKILL.md` files stay compact. Rollback via `git checkout -- .skills/productivity/{context,plan}/`.
