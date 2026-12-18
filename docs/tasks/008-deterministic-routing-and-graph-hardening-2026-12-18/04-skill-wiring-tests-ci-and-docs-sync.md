---
title: "Surgical Skill Wiring, Unit Tests, CI Integration & Documentation Sync"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/008-deterministic-routing-and-graph-hardening"
base_commit: "be1d151"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, skills, testing, ci, docs]
---

# Phase 04: Surgical Skill Wiring, Unit Tests, CI Integration & Documentation Sync

## Objective

- Wire `resolve-context.ts`, `check-gates.ts`, and a 1-line No-Echo discipline surgically into workflow skills, protect critical `scripts/lib/` helpers with fast zero-dependency `node:test` unit tests in CI, and sync all affected READMEs, guides, and evals.

## Prerequisites

- Phase 03 completed.
- Active branch must match `feat/008-deterministic-routing-and-graph-hardening` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/productivity/{plan,execute,ship}/SKILL.md` and `.skills/engineering/review/SKILL.md` — add silent one-line `resolve-context.ts` / `check-gates.ts` invocations and a 1-line No-Echo / compact-output discipline (keep every `SKILL.md` ≤ 120 lines).
  - `scripts/tests/*.test.ts` — minimal zero-dependency `node:test` unit tests covering `markdown-links.ts` (relative project sync, global sync, fenced code blocks, `compatibility`), `cross-references.ts` (`consultedSkills`, orphan rules, principle parity), `context-resolver.ts` (glob routing, `alwaysApply`, specialist detection), and `workflow-gates.ts` (hard-fail invariants vs. soft warnings, Conventional Commits).
  - `package.json`, `.github/workflows/ci.yml`, `.github/workflows/daily-maintenance.yml` — add `"test": "node --test \"scripts/tests/*.test.ts\""` and wire into CI gate.
  - `scripts/README.md`, `schemas/README.md`, `docs/tasks/README.md`, `docs/guide/{architecture-and-relationships,maintenance,submodule-setup,workflow-guide}.md`, `.evals/{context-to-plan,autonomous-delivery}/eval.json` — sync new scripts, `consultedSkills`, `pnpm test`, and index entries.
- **Out of Scope:**
  - Broad rewrites of unrelated skills (`ui-ux`, `refactor`, `test`) or creating LLM-as-judge eval runners.
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md).

## Tasks

- [x] `04.1` — Surgically wire `resolve-context.ts`, `check-gates.ts`, and 1-line No-Echo discipline into `plan`, `execute`, `review`, and `ship` `SKILL.md` files (preserving ≤ 120 line budget).
- [x] `04.2` — Add focused `node:test` unit tests under `scripts/tests/` and add `"test"` script to `package.json`.
- [x] `04.3` — Wire `pnpm test` into `.github/workflows/ci.yml` (and `ci-gate`) and `.github/workflows/daily-maintenance.yml`.
- [x] `04.4` — Update `scripts/README.md`, `schemas/README.md`, `docs/guide/*.md`, and `.evals/*/eval.json` (`staticChecks` includes `pnpm test`).
- [x] `04.5` — Run `pnpm format` and verify all checks pass cleanly.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm check:staleness && pnpm format:check`
- **Test Cases:** Positive & negative test cases pass for link rewriter, graph cross-references, context resolver, and workflow gates; all 81+ context documents pass strict validation with 0 findings.

## Risks & Rollback

- Keep `scripts/README.md` indexing every `.ts` file under `scripts/` (including `scripts/tests/*.test.ts` — verify `index-integrity.ts` handling of `scripts/tests/` so `validate:strict` remains clean).
