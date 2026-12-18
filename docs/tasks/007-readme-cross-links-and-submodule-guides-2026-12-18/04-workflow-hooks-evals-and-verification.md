---
title: "Workflow Maintenance Hooks, Evals & Full Verification"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/007-readme-cross-links-and-submodule-guides"
base_commit: "3164814"
status: done
created: "2026-12-18"
tags: [task, phase, skills, evals, verification]
---

# Phase 04: Workflow Maintenance Hooks, Evals & Full Verification

## Objective

- Wire directory `README.md` & cross-reference maintenance checks into `review` and `ship` skills, update evaluation coverage, and prove the entire repository passes all strict checks and negative-test verification.

## Prerequisites

- Phase `03` complete (`pnpm validate:strict` passing across all READMEs and guides).
- Active branch must match `feat/007-readme-cross-links-and-submodule-guides` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/engineering/review/references/review-checklist.md` — Add a concise check flagging newly added/renamed/removed docs, rules, skills, agents, or directories whose parent `README.md` or cross-references were not updated.
  - `.skills/productivity/ship/SKILL.md` — Add concise Step 1 & Quality Gate reminder to update affected directory `README.md`s and cross-links before committing (keeping `SKILL.md` ≤ 120 lines).
  - `.evals/autonomous-delivery/eval.json` — Add/update assertion ensuring `review`/`ship` maintain affected index `README.md`s and cross-references when surfaces change.
- **Out of Scope:**
  - Changing unrelated skill semantics or exceeding the 120-line `SKILL.md` cap.
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md)

## Tasks

- [x] `04.1` — Update `.skills/engineering/review/references/review-checklist.md` to verify directory `README.md` indexes and cross-references stay synchronized with added/moved/removed artifacts.
- [x] `04.2` — Update `.skills/productivity/ship/SKILL.md` to require updating affected directory `README.md`s & cross-references during Step 1 (verify line count remains ≤ 120).
- [x] `04.3` — Update `.evals/autonomous-delivery/eval.json` to include README/cross-reference maintenance verification in post-plan delivery scenarios.
- [x] `04.4` — Run full verification suite (`pnpm typecheck`, `pnpm validate:strict`, `pnpm check:staleness`, `pnpm format:check`, and `pnpm sync-skills -- --targets all --dry-run`).

## Verification

- **Checks:** `pnpm typecheck && pnpm validate:strict && pnpm check:staleness && pnpm format:check && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** All checks exit `0`; `ship/SKILL.md` stays ≤ 120 lines; `sync-skills --dry-run` succeeds cleanly with zero link errors.

## Risks & Rollback

- Keep `.skills/productivity/ship/SKILL.md` concise so it stays well below `MAX_SKILL_LINES` (120). Rollback via `git checkout -- .skills/ .evals/`.
