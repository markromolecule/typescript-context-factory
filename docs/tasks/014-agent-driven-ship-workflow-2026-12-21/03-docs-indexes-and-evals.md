---
title: "Sync Handoff, Guides, Indexes & Autonomous Delivery Evals"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/014-agent-driven-ship-workflow"
base_commit: "8e4fc7a"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, docs, evals]
---

# Phase 03: Sync Handoff, Guides, Indexes & Autonomous Delivery Evals

## Objective

- Synchronize pipeline handoff docs, developer guides, generated README indexes, and `evals/autonomous-delivery/eval.json` so every reference reflects `pr-agent`, `templates/PR.md`, `ADR-0014`, and the automated PR/CI iteration loop, and pass all repository verification checks.

## Prerequisites

- Phase 02 (`02-ship-skill-and-pr-workflow.md`) marked `done`.
- Active branch must match `feat/014-agent-driven-ship-workflow` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/context/references/handoff.md` — update Stage 9 (`ship`) owner (`pr-agent`) and output description (`templates/PR.md`, CI/review loop, Merge-Ready handoff).
  - `skills/productivity/execute/SKILL.md` — update Step 3 (`ship`) handoff note to reflect `pr-agent` and Merge-Ready verification loop (stay ≤ 120 lines).
  - `docs/guide/workflow-guide.md` — update agent roster (`5 → 6`, add `pr-agent`) and `/ship` summary.
  - `docs/guide/architecture-and-relationships.md` — update component counts (`agents/ (6)`, `templates/ (9)`), add `ADR-0014` link.
  - `evals/autonomous-delivery/eval.json` — add `agents/pr-agent/AGENT.md` to `targetAgents` and add assertions/scenario covering `templates/PR.md`, CI watch/fix loop (≤ 3 iterations), review-comment triage, conflict-free base sync, and Merge-Ready stop gate.
  - Auto-synced index READMEs via `node scripts/sync-indexes.ts` (`agents/README.md`, `templates/README.md`, `docs/adr/README.md`, `docs/tasks/README.md`).
- **Out of Scope:**
  - Any new scripts under `scripts/`.
  - Modifying `.github/workflows/*.yml`.
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/kiss.md`](../../../principles/kiss.md)

## Tasks

- [x] `03.1` — Update `skills/productivity/context/references/handoff.md` and `skills/productivity/execute/SKILL.md` for `pr-agent` ownership and iterative CI/PR verification.
- [x] `03.2` — Update `docs/guide/workflow-guide.md` and `docs/guide/architecture-and-relationships.md` for the 6-agent roster, `templates/PR.md`, and `ADR-0014`.
- [x] `03.3` — Expand `evals/autonomous-delivery/eval.json` with `pr-agent` and automated PR/CI iteration assertions (valid against `schemas/eval.schema.json`).
- [x] `03.4` — Run `node scripts/sync-indexes.ts`, format with `pnpm format`, and run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run`).

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** All existing unit tests pass, zero schema/integrity/link/index/staleness findings, zero new files under `scripts/`, and `sync-skills --dry-run` cleanly rewrites links for `ship` + `references/pr-workflow.md`.

## Risks & Rollback

- Ensure `CONTEXT-MAP.md` stays ≤ 60 lines and `TASK.md` stays ≤ 70 lines; run `node scripts/check-gates.ts --gate pre-execute` and `--gate pre-ship` before pushing.
