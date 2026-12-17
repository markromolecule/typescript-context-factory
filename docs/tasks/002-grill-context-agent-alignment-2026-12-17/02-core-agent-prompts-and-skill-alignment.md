---
title: "Core Agent Prompt Parity & Bidirectional Skill Alignment"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/002-grill-context-agent-alignment"
base_commit: "eee9f01"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, agents, prompts]
---

# Phase 02: Core Agent Prompt Parity & Bidirectional Skill Alignment

## Objective

- Align `pm-agent` and `architect-agent` ownership and operating rules with the enforced workflow gates, wire `pm-agent` as a bi-linked Collaborator on `adr`, and add `prompts/system-prompt.md` + `prompts/subagent-invocation.md` parity matching `ui-ux-agent`.

## Prerequisites

- Phase 01 completed (`01-context-template-and-workflow-skills.md`).
- Active branch must match `feat/002-grill-context-agent-alignment` before editing files.

## Scope & Files

- **In Scope:**
  - `.agents/pm-agent/AGENT.md` — add `.skills/productivity/adr/SKILL.md` to `skills`, add ADR Collaborator ownership, add mandatory grilling & stop-gate rules, and link `prompts/`.
  - `.agents/pm-agent/prompts/system-prompt.md` — new core system prompt mirroring `.agents/ui-ux-agent/prompts/system-prompt.md` structure.
  - `.agents/pm-agent/prompts/subagent-invocation.md` — new delegation template mirroring `.agents/ui-ux-agent/prompts/subagent-invocation.md`.
  - `.skills/productivity/adr/SKILL.md` — add [`pm-agent`](../../../.agents/pm-agent/AGENT.md) under `Agent Role Ownership` as Collaborator (synchronized with `pm-agent/AGENT.md` for `cross-references.ts`).
  - `.agents/architect-agent/AGENT.md` — align stop-gate, ADR approval, `grill_status` verification, lazy consultant rules, and link `prompts/`.
  - `.agents/architect-agent/prompts/system-prompt.md` — new core system prompt for grilling, 1-3-1 ADRs, planning, and refactoring.
  - `.agents/architect-agent/prompts/subagent-invocation.md` — new delegation template for `grill-with-docs`, `adr`, `plan`, and `refactor`.
  - `.agents/README.md` — update `pm-agent` registered skills summary to include `adr` and `plan`.
  - `.agents/ui-ux-agent/AGENT.md` — verify consultant wording aligns with `pm-agent`/`architect-agent` without altering its `skills` array.
- **Out of Scope:**
  - Creating files under empty stub directories `.agents/db-agent/` or `.agents/devops-agent/`.
  - TypeScript validator code in `app/src/` (Phase 03).
- **Applicable Rules & Principles:** [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md), [`.rules/global/naming-conventions.md`](../../../.rules/global/naming-conventions.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `02.1` — Update `.agents/pm-agent/AGENT.md` (`skills` includes `.skills/productivity/adr/SKILL.md`, explicit mandatory grilling & stop-gate rules, `prompts/` links) and add `pm-agent` as Collaborator in `.skills/productivity/adr/SKILL.md`.
- [x] `02.2` — Author `.agents/pm-agent/prompts/system-prompt.md` and `.agents/pm-agent/prompts/subagent-invocation.md` encoding mandatory `grill-with-docs` handoff, stop-and-wait gates, `grill_status`, and token budgets.
- [x] `02.3` — Update `.agents/architect-agent/AGENT.md` and author `.agents/architect-agent/prompts/system-prompt.md` and `.agents/architect-agent/prompts/subagent-invocation.md` encoding relentless 1-3-question/branch grilling, ADR `proposed`→`accepted` pauses, `plan` `grill_status` checks, and lazy specialist consultation.
- [x] `02.4` — Update `.agents/README.md` and audit `.agents/ui-ux-agent/AGENT.md` for consistent specialist consultant terminology.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm `cross-references.ts` passes bidirectional checks for `pm-agent` (`context`, `grill-with-docs`, `adr`, `plan`), `architect-agent` (`context`, `grill-with-docs`, `adr`, `plan`, `refactor`), and `ui-ux-agent` (`ui-ux`); verify `adr/SKILL.md` stays ≤ 120 lines.

## Risks & Rollback

- Linking `ui-ux-agent/AGENT.md` with a relative Markdown link inside workflow `SKILL.md` files would fail `cross-references.ts`; keep specialist consultants as plain backticked names inside workflow `SKILL.md` files. Rollback via `git checkout -- .agents/ .skills/productivity/adr/SKILL.md`.
