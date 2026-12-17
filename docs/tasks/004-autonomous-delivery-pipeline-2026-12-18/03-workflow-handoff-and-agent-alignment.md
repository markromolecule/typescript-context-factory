---
title: "Align plan, handoff.md & Core Agents with Autonomous Post-Plan Delivery"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/004-autonomous-delivery-pipeline"
base_commit: "14f3017"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, skills, agents, handoff]
---

# Phase 03: Align `plan`, `handoff.md` & Core Agents with Autonomous Post-Plan Delivery

## Objective

- Connect the pre-plan approval gate in `plan` directly to the autonomous post-plan delivery pipeline (`execute → test → review → ship`), updating `handoff.md` and both `architect-agent` and `pm-agent` specs and prompts.

## Prerequisites

- Phases 01–02 completed (`execute`, `test`, `review`, `ship` passing `pnpm validate:strict`).
- Active branch must match `feat/004-autonomous-delivery-pipeline` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/productivity/plan/SKILL.md` (≤ 120 lines) & `agents/openai.yaml` — state explicitly at Step 5 Approval Gate that approving `TASK.md` launches autonomous `execute → test → review → ship` on `task_branch` and pre-authorizes committing & pushing to `origin/<task_branch>` (never `main`, never force-push).
  - `.skills/productivity/context/references/handoff.md` — extend workflow diagram & stage table to include post-plan autonomous stages (`execute`, `test`, `review`, `ship`) and circuit-breaker escalation rules.
  - `.agents/architect-agent/AGENT.md`, `prompts/system-prompt.md`, & `prompts/subagent-invocation.md` — document ownership of `execute`, `test`, `review`, `ship`, continuous Phase 01 → N execution, adversarial E2E testing, and 3-attempt circuit-breaker.
  - `.agents/pm-agent/AGENT.md`, `prompts/system-prompt.md`, & `prompts/subagent-invocation.md` — document `pm-agent` collaboration on `ship` documentation alignment with `CONTEXT.md`.
- **Out of Scope:**
  - Modifying `.agents/ui-ux-agent/` or authoring `.agents/db-agent/` / `.agents/devops-agent/`.
  - Updating `.skills/README.md`, `HOME.md`, and `.evals/` (Phase 04).
- **Applicable Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `03.1` — Update `.skills/productivity/plan/SKILL.md` (keep ≤ 120 lines) and `agents/openai.yaml` to link `execute` and make `TASK.md` approval explicitly authorize autonomous `execute → test → review → ship` + `origin/<task_branch>` push.
- [x] `03.2` — Update `.skills/productivity/context/references/handoff.md` to document both the interactive pre-plan gates (`⏸`) and the autonomous post-plan pipeline (`execute → test → review → ship`) plus circuit-breaker stop conditions.
- [x] `03.3` — Update `.agents/architect-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) to reflect ownership and operating rules across `execute`, `test`, `review`, and `ship`.
- [x] `03.4` — Update `.agents/pm-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) to reflect `ship` documentation alignment collaboration.

## Verification

- **Checks:** `wc -l .skills/productivity/plan/SKILL.md .skills/productivity/context/SKILL.md && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm `agent-integrity.ts`, `skill-integrity.ts`, and `cross-references.ts` all pass with 0 findings across all agents and skills.

## Risks & Rollback

- Ensure `plan/SKILL.md` stays ≤ 120 lines and `agent-integrity.ts` finds zero broken relative links inside updated `prompts/*.md`. Rollback via `git checkout -- .skills/productivity/plan/ .skills/productivity/context/references/handoff.md .agents/`.
