---
title: "Context Template grill_status & Mandatory Stop-Gate Workflow Skills"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/002-grill-context-agent-alignment"
base_commit: "eee9f01"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, skills, templates]
---

# Phase 01: Context Template `grill_status` & Mandatory Stop-Gate Workflow Skills

## Objective

- Enforce mandatory `grill-with-docs` execution (explicit user opt-out only), hard stop-and-wait user gates across `context`/`grill-with-docs`/`adr`, and `grill_status` verification in `.templates/CONTEXT.md` and `plan`.

## Prerequisites

- None (first phase).
- Active branch must match `feat/002-grill-context-agent-alignment` before editing files.

## Scope & Files

- **In Scope:**
  - `.templates/CONTEXT.md` — add `grill_status: pending # pending | completed | user-opted-out` and tighten Ready Gate checklist.
  - `.skills/productivity/context/SKILL.md` — make `grill-with-docs` mandatory by default, add explicit pause-and-ask gate, keep ≤ 120 lines.
  - `.skills/productivity/context/references/handoff.md` — replace auto-advance/silent fast-path prose with explicit stop-and-wait boundaries and user-opt-out-only fast path.
  - `.skills/productivity/context/references/discovery-readiness.md` — require `grill_status` (`completed` or `user-opted-out`) and explicit user confirmation in Ready Gate.
  - `.skills/productivity/context/agents/openai.yaml` — update `default_prompt` to reflect mandatory grilling and ADR/ready stop gates.
  - `.skills/engineering/grill-with-docs/SKILL.md` & `agents/openai.yaml` — add explicit turn-boundary STOP rule (never fabricate/self-answer user replies) and set `grill_status: completed`.
  - `.skills/productivity/adr/SKILL.md` & `agents/openai.yaml` — add explicit stop-and-wait gate between `status: proposed` and `status: accepted`.
  - `.skills/productivity/plan/SKILL.md` & `agents/openai.yaml` — verify both `status: ready` and `grill_status !== pending` before branching.
- **Out of Scope:**
  - `.agents/` definitions and `pm-agent` ↔ `adr` bidirectional link wiring (Phase 02).
  - TypeScript validator code in `app/src/` (Phase 03) and `.evals/` / `docs/guide/HOME.md` (Phase 04).
- **Applicable Rules & Principles:** [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `01.1` — Add `grill_status: pending # pending | completed | user-opted-out` to `.templates/CONTEXT.md` frontmatter and tighten Section 8 Ready Gate wording.
- [x] `01.2` — Update `.skills/productivity/context/SKILL.md`, `references/handoff.md`, `references/discovery-readiness.md`, and `agents/openai.yaml` with mandatory `grill-with-docs` default, explicit user opt-out fast-path rule, and hard stop-and-wait gates.
- [x] `01.3` — Update `.skills/engineering/grill-with-docs/SKILL.md` and `agents/openai.yaml` to mandate ending the turn and waiting for user answers per branch (1–3 questions), forbidding self-answered assumptions, and updating `grill_status: completed`.
- [x] `01.4` — Update `.skills/productivity/adr/SKILL.md` and `agents/openai.yaml` to mandate pausing at `status: proposed` until explicit user approval moves it to `accepted`.
- [x] `01.5` — Update `.skills/productivity/plan/SKILL.md` and `agents/openai.yaml` to require both `status: ready` and `grill_status !== pending` (routing back to `context`/`grill-with-docs` otherwise).

## Verification

- **Checks:** `wc -l .skills/productivity/context/SKILL.md .skills/engineering/grill-with-docs/SKILL.md .skills/productivity/adr/SKILL.md .skills/productivity/plan/SKILL.md && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm every updated `SKILL.md` is ≤ 120 lines, all relative links and `openai.yaml` files validate cleanly, and `ctx scaffold context` inherits `grill_status: pending`.

## Risks & Rollback

- Tight wording is required so `context/SKILL.md` and `grill-with-docs/SKILL.md` stay well under the 120-line budget; move detailed matrices to `references/handoff.md` if needed. Rollback via `git checkout -- .templates/CONTEXT.md .skills/`.
