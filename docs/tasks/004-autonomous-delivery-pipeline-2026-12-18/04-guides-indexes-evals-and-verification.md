---
title: "Update Guides, Skill Index & Add Autonomous Delivery Eval Suite"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/004-autonomous-delivery-pipeline"
base_commit: "14f3017"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, docs, evals, verification]
---

# Phase 04: Update Guides, Skill Index & Add Autonomous Delivery Eval Suite

## Objective

- Document the full 10-skill workflow in `.skills/README.md` and `docs/guide/HOME.md`, add `.evals/autonomous-delivery/eval.json` covering the new post-plan delivery guardrails, and run complete end-to-end factory verification.

## Prerequisites

- Phases 01–03 completed.
- Active branch must match `feat/004-autonomous-delivery-pipeline` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/README.md` — list all 10 canonical skills (`context`, `grill-with-docs`, `adr`, `plan`, `execute`, `test`, `review`, `ship`, `refactor`, `ui-ux`).
  - `docs/guide/HOME.md` — update feature workflow diagram and skill table with `execute`, `test`, `review`, `ship` (and document autonomous post-plan delivery + 3-attempt circuit-breaker).
  - `.evals/autonomous-delivery/eval.json` — schema-validated eval suite covering: (1) continuous Phase 01 → N execution on approved `TASK.md` with zero inter-phase nudges, (2) failure-seeking E2E testing that flags an unconsidered edge case without weakening assertions, (3) holistic review auto-fixing `.rules/typescript/` violations + documenting `POST /api/...` before shipping to `task_branch`, and (4) 3-attempt circuit-breaker & `HEAD !== task_branch` abort guardrails.
  - `.evals/README.md` — list the new `autonomous-delivery` eval suite if indexed there.
- **Out of Scope:**
  - Modifying existing `.evals/context-to-plan/eval.json` pre-plan assertions (keep intact).
- **Applicable Rules & Principles:** [`schemas/eval.schema.json`](../../../schemas/eval.schema.json), [`schemas/index.schema.json`](../../../schemas/index.schema.json), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `04.1` — Update `.skills/README.md` and `docs/guide/HOME.md` to document all 10 skills and the interactive pre-plan → autonomous post-plan workflow.
- [x] `04.2` — Create `.evals/autonomous-delivery/eval.json` conforming to `schemas/eval.schema.json` targeting `execute`, `test`, `review`, `ship`, `architect-agent`, `pm-agent`, and key rules.
- [x] `04.3` — Check `.evals/README.md` and list `autonomous-delivery` if suites are enumerated there.
- [x] `04.4` — Run full verification suite (`pnpm format`, `pnpm format:check`, `pnpm typecheck`, `pnpm validate:strict`, `pnpm check:staleness`, `pnpm sync-skills -- --targets all --dry-run`) and confirm all 10 skills sync cleanly with rewritten portable links and every `SKILL.md` ≤ 120 lines.

## Verification

- **Checks:** `wc -l .skills/*/*/SKILL.md && pnpm typecheck && pnpm format:check && pnpm validate:strict && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** Confirm `pnpm validate:strict` passes 100% (0 findings) across all schemas including the new `.evals/autonomous-delivery/eval.json`; confirm `pnpm sync-skills -- --targets all --dry-run` plans all 10 skills (`execute`, `test`, `review`, `ship`, + existing 6) with all `references/` and `openai.yaml` files.

## Risks & Rollback

- Verify every path in `.evals/autonomous-delivery/eval.json` (`targetSkills`, `targetAgents`, `targetRules`) exists on disk (`context-loader.ts` checks every path). Rollback via `rm -rf .evals/autonomous-delivery && git checkout -- .skills/README.md docs/guide/HOME.md .evals/README.md`.
