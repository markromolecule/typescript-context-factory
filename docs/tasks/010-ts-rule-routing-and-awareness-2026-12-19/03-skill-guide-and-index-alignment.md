---
title: "Skill, Guide, Root Instruction & Index Alignment"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/010-ts-rule-routing-and-awareness"
base_commit: "ed972cf"
status: done # planned | in-progress | done
created: "2026-12-19"
tags: [task, phase, skills, docs]
---

# Phase 03: Skill, Guide, Root Instruction & Index Alignment

## Objective

- Update root `AGENTS.md`, host setup docs, workflow skills (`plan`, `execute`), and `scripts/README.md` so agents consistently resolve (`--layers` / `--files`) and read matched TypeScript rules before planning or generating code.

## Prerequisites

- Phase 02 completed (`02-resolver-layers-and-summary-output.md`).
- Active branch must match `feat/010-ts-rule-routing-and-awareness` before editing files.

## Scope & Files

- **In Scope:**
  - `AGENTS.md` — mention `--layers <csv>` alongside `--files` / `--diff` in the mechanical gates line.
  - `docs/guide/submodule-setup.md` — update the host `AGENTS.md` snippet with explicit pre-code resolve-and-read guidance (`--layers` before files exist, `--files` / `--diff` for existing files).
  - `.skills/productivity/plan/SKILL.md` — update Step 3 to reference `--layers <csv>` (for new files) or `--files <in-scope-csv>` when selecting phase rules (keep ≤ 120 lines).
  - `.skills/productivity/execute/SKILL.md` — clarify read-first discipline for resolved `.rules/typescript/` files before editing TypeScript code (keep ≤ 120 lines).
  - `scripts/README.md` — document `--layers <csv>` and compact `path — description` output on `resolve-context.ts`.
  - `docs/tasks/README.md` — mark task `010` as `done` upon completion.
- **Out of Scope:**
  - `.rules/**`, `scripts/*.ts`, `scripts/lib/**`, `.evals/**`, and `.github/**`.
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md)

## Tasks

- [x] 03.1 — Update `AGENTS.md` and `docs/guide/submodule-setup.md` host snippet to instruct pre-code `resolve-context.ts --layers <csv>` / `--files <csv>` resolution and reading matched rules first.
- [x] 03.2 — Update `.skills/productivity/plan/SKILL.md` and `.skills/productivity/execute/SKILL.md` with `--layers` pre-file resolution and read-first TS rule guidance (staying strictly ≤ 120 lines each).
- [x] 03.3 — Sync `scripts/README.md` for `resolve-context.ts` `--layers` & summary output, and run the full verification suite.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** `validate:strict` confirms all `SKILL.md` ≤ 120 lines, all relative links valid across `AGENTS.md`, `docs/guide/submodule-setup.md`, and `README.md` indexes, and `sync-skills.ts --dry-run` succeeds cleanly.

## Risks & Rollback

- Breaking relative Markdown links or exceeding `SKILL.md` 120-line budget will be caught immediately by `pnpm validate:strict`. Revert via `git checkout -- AGENTS.md docs/guide/submodule-setup.md .skills/ scripts/README.md`.
