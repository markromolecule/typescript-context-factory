---
title: "Evals Update, Usage Guide Sync & Full Factory Verification"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/002-grill-context-agent-alignment"
base_commit: "eee9f01"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, evals, docs, verification]
---

# Phase 04: Evals Update, Usage Guide Sync & Full Factory Verification

## Objective

- Align `.evals/context-to-plan/eval.json` and `docs/guide/HOME.md` with the mandatory grilling default, explicit user opt-out fast path, and stop-and-wait gates, then run the full factory verification suite.

## Prerequisites

- Phases 01, 02, and 03 completed.
- Active branch must match `feat/002-grill-context-agent-alignment` before editing files.

## Scope & Files

- **In Scope:**
  - `.evals/context-to-plan/eval.json` —
    - Update `full-path-with-adr` assertions to verify turn-boundary stop-and-wait grilling, ADR `proposed`→`accepted` approval wait, and `grill_status: completed`.
    - Update `fast-path-no-bloat` prompt & assertions to require explicit user opt-out (`grill_status: user-opted-out`) rather than silent grill skipping.
    - Add guardrail scenario asserting `context` pauses and asks clarifying questions instead of silently advancing to `plan`, and `plan` rejects `grill_status: pending`.
  - `docs/guide/HOME.md` — update Section 2 & Section 3 workflow guidance to reflect mandatory grilling by default, explicit user opt-out fast path, `grill_status`, and complete skill list (`ui-ux` included).
  - `docs/tasks/002-grill-context-agent-alignment-2026-12-17/TASK.md` — mark completed phase statuses once Phases 01–04 pass.
- **Out of Scope:**
  - Creating new eval suites outside `.evals/context-to-plan/`.
  - Modifying `schemas/eval.schema.json`.
- **Applicable Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `04.1` — Update `.evals/context-to-plan/eval.json` (conform strictly to `schemas/eval.schema.json`) with updated `full-path-with-adr`, explicit opt-out `fast-path-no-bloat`, and new mandatory-grill / `grill_status: pending` guardrail scenarios.
- [x] `04.2` — Update `docs/guide/HOME.md` Section 2 & 3 to document mandatory `grill-with-docs` default, stop-and-wait gates, explicit opt-out fast path, and accurate canonical skills list.
- [x] `04.3` — Run the full static + CLI export verification pipeline (`typecheck`, `build`, `format:check`, `validate:strict`, `install --targets all --dry-run`, `doctor`).

## Verification

- **Checks:** `pnpm typecheck && pnpm build && pnpm format:check && pnpm validate:strict && node dist/cli/index.js install --targets all --dry-run && node dist/cli/index.js doctor`
- **Test Cases:**
  - `eval.json` validates against `schemas/eval.schema.json` with all `targetSkills`, `targetAgents`, and `targetRules` resolving cleanly.
  - `install --targets all --dry-run` cleanly plans exports for all canonical skills without broken rewritten relative links.

## Risks & Rollback

- Ensure new assertion `type` values in `.evals/context-to-plan/eval.json` match the allowed enum in `schemas/eval.schema.json`. Rollback via `git checkout -- .evals/context-to-plan/eval.json docs/guide/HOME.md`.
