---
title: "Zero-Script ship Skill & Iterative PR/CI Workflow Reference"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/014-agent-driven-ship-workflow"
base_commit: "8e4fc7a"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, ship, workflow]
---

# Phase 02: Zero-Script `ship` Skill & Iterative PR/CI Workflow Reference

## Objective

- Author `skills/productivity/ship/references/pr-workflow.md` and upgrade `skills/productivity/ship/SKILL.md` (≤ 120 lines) and `skills/productivity/ship/agents/openai.yaml` to drive the complete native `git`/`gh` PR creation, CI/CD watch, bounded fix, review-triage, base-sync, and Merge-Ready loop with zero new scripts.

## Prerequisites

- Phase 01 (`01-pr-template-and-agent.md`) marked `done`.
- Active branch must match `feat/014-agent-driven-ship-workflow` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/productivity/ship/references/pr-workflow.md` — new workflow playbook detailing Iteration 0 (check discovery from `package.json`/`.github/workflows/`, preflight, push, PR creation from `templates/PR.md` + optional `.github/pull_request_template.md` host sync), CI & review watching (`gh pr checks --watch`, `gh pr view --json`, `gh run view --log-failed`), failure classification matrix (code/lint/test defect vs. metadata/title vs. ≤ 1 infra flake rerun vs. actionable vs. non-actionable review comment vs. `BEHIND`/`DIRTY` base sync), 3-iteration + repeated-error circuit-breaker, `gh`-unavailable fallback, and Merge-Ready handoff.
  - `skills/productivity/ship/SKILL.md` — upgrade primary owner to `pr-agent` (`architect-agent`, `pm-agent`, `devops-agent` collaborators/consultants), declare `templates/PR.md` & `references/pr-workflow.md` in `compatibility` & links, keep factory-only maintenance calls (`sync-indexes.ts`, `archive-context.ts`, `check-gates.ts`) strictly conditional to `typescript-context-factory`, stay ≤ 120 lines.
  - `skills/productivity/ship/agents/openai.yaml` — update `short_description` and `default_prompt` to reflect `pr-agent`, `templates/PR.md`, and iterative CI/PR verification to Merge-Ready.
- **Out of Scope:**
  - Any new scripts under `scripts/`.
  - Guides, README indexes, and evals (Phase 03).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`rules/typescript/api/api-documentation.md`](../../../rules/typescript/api/api-documentation.md), [`principles/kiss.md`](../../../principles/kiss.md)

## Tasks

- [x] `02.1` — Create `skills/productivity/ship/references/pr-workflow.md` encoding the complete zero-script `git`/`gh` iteration state machine, triage matrix, base-drift rules (`git merge --no-edit`, abort on conflict), review-comment handling, circuit-breakers, and Merge-Ready stop gate.
- [x] `02.2` — Update `skills/productivity/ship/SKILL.md` (≤ 120 lines) to wire `pr-agent` as Primary Owner, link `templates/PR.md` and `references/pr-workflow.md`, separate host-repo zero-script commands from conditional factory-only scripts, and enforce Merge-Ready verification.
- [x] `02.3` — Update `skills/productivity/ship/agents/openai.yaml` to match the upgraded `ship` workflow.

## Verification

- **Checks:** `pnpm validate:strict && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** Confirm `ship/SKILL.md` ≤ 120 lines, zero broken relative links, `pr-workflow.md` linked (not orphaned), bidirectional `pr-agent`/`architect-agent`/`pm-agent`/`devops-agent` ↔ `ship/SKILL.md` symmetry passes, and portable link rewriting succeeds in `sync-skills --dry-run`.

## Risks & Rollback

- Keep `ship/SKILL.md` strictly concise (target ~80–100 lines, hard limit 120) by delegating detailed `gh` command matrices and triage tables to `references/pr-workflow.md`.
