---
title: "Sync Workflow Docs, Agents, Eval Suite & Run Full Verification"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "fix/006-ship-conventional-pr-title"
base_commit: "95f00c1"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, evals, agents, verification]
---

# Phase 02: Sync Workflow Docs, Agents, Eval Suite & Run Full Verification

## Objective

- Align `plan`, `handoff.md`, `architect-agent`, `.skills/README.md`, and `.evals/autonomous-delivery/eval.json` with the tightened `ship` Conventional Commit & PR title contract, then run full validation, typecheck, staleness, formatting, and dry-run skill sync.

## Prerequisites

- Phase 01 completed (`git-commit.md` and `ship/SKILL.md` updated).
- Active branch must match `fix/006-ship-conventional-pr-title` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/productivity/plan/SKILL.md` — Clarify that approving `TASK.md` pre-authorizes committing, pushing to `origin/<task_branch>`, and opening/updating a Conventional Commit PR via `gh` (never `main`, never auto-merge).
  - `.skills/productivity/context/references/handoff.md` — Sync stage 9 (`Ship`) and approval gate wording with Conventional Commit PR creation.
  - `.skills/README.md` — Sync `ship` one-liner summary.
  - `.agents/architect-agent/AGENT.md`, `.agents/architect-agent/prompts/system-prompt.md`, `.agents/architect-agent/prompts/subagent-invocation.md` — Align `ship` expectations with pre-push commit verification and Conventional Commit PR creation.
  - `.evals/autonomous-delivery/eval.json` — Add assertion verifying pre-push Conventional Commit check and Conventional Commit PR title compliance (`gh pr create --title`).
- **Out of Scope:**
  - Modifying `scripts/` or `.github/workflows/`.
- **Applicable Rules & Principles:** [`schemas/eval.schema.json`](../../../schemas/eval.schema.json), [`scripts/lib/validators/cross-references.ts`](../../../scripts/lib/validators/cross-references.ts), [`scripts/lib/validators/agent-integrity.ts`](../../../scripts/lib/validators/agent-integrity.ts).

## Tasks

- [x] 2.1 — Update `plan/SKILL.md`, `context/references/handoff.md`, and `.skills/README.md` to reflect pre-authorized Conventional Commit PR creation in `ship`.
- [x] 2.2 — Update `architect-agent` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`).
- [x] 2.3 — Update `.evals/autonomous-delivery/eval.json` with a Conventional Commit PR-title & pre-push commit-subject assertion.
- [x] 2.4 — Run full verification (`validate:strict`, `typecheck`, `format:check`, `check-staleness`, `sync-skills --dry-run`).

## Verification

- **Checks:** `node scripts/validate.ts --strict && ./node_modules/.bin/tsc --noEmit && ./node_modules/.bin/prettier --check . && node scripts/check-staleness.ts && node scripts/sync-skills.ts --targets all --dry-run`
- **Test Cases:** Zero schema/eval/link/cross-reference errors, all `SKILL.md` ≤ 120 lines, clean Prettier formatting, and dogfooding the new `ship` flow to open PR #9 with a validated Conventional Commit title.

## Risks & Rollback

- Keep `plan/SKILL.md` strictly ≤ 120 lines. Easy rollback via `git checkout` on touched files.
