---
title: "Author Adversarial test & Rule-Backed review Skills"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/004-autonomous-delivery-pipeline"
base_commit: "14f3017"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, skills, test, review]
---

# Phase 02: Author Adversarial `test` & Rule-Backed `review` Skills

## Objective

- Create `.skills/engineering/test/` (with `references/adversarial-testing.md`) and `.skills/engineering/review/` (with `references/review-checklist.md`), wire cross-skill links in `execute/SKILL.md`, and register both skills in `architect-agent/AGENT.md`.

## Prerequisites

- Phase 01 completed (`execute`, `ship`, and `.templates/FEATURE-DOC.md` passing `pnpm validate:strict`).
- Active branch must match `feat/004-autonomous-delivery-pipeline` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/engineering/test/SKILL.md` (≤ 120 lines), `references/adversarial-testing.md`, and `agents/openai.yaml` — affected-module scoping (anti-mess hygiene, zero test bloat) + adversarial end-to-end testing that probes real boundaries, failure modes, and unconsidered edge cases (failing tests are high-value wins—never weakened or deleted to force green; bugs within spec are fixed, unanticipated product edge cases are escalated).
  - `.skills/engineering/review/SKILL.md` (≤ 120 lines), `references/review-checklist.md`, and `agents/openai.yaml` — holistic diff review for correctness/bugs, `.rules/typescript/` compliance, `.principles/`, modularity/scalability, and `DESIGN.md` (when UI touched), with auto-remediation (leveraging `refactor` rules) and re-testing up to 3 attempts.
  - `.skills/productivity/execute/SKILL.md` — wire direct Markdown links to `test` and `review` in the post-phase pipeline (`execute → test → review → ship`).
  - `.agents/architect-agent/AGENT.md` — register `.skills/engineering/test/SKILL.md` and `.skills/engineering/review/SKILL.md` in `skills`.
- **Out of Scope:**
  - Updating `plan/SKILL.md`, `handoff.md`, and agent `prompts/*.md` (Phase 03).
  - Updating `.skills/README.md`, `HOME.md`, and `.evals/` (Phase 04).
- **Applicable Rules & Principles:** [`.rules/typescript/api/testing.md`](../../../.rules/typescript/api/testing.md), [`.rules/typescript/database/testing-data-access-layer.md`](../../../.rules/typescript/database/testing-data-access-layer.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `02.1` — Create `.skills/engineering/test/references/adversarial-testing.md` detailing affected-module scoping, anti-mess test hygiene, E2E boundary coverage, failure-seeking edge-case matrix (inputs, auth, concurrency, partial failures, error recovery), and the "failing test = signal, never weaken assertions" contract.
- [x] `02.2` — Create `.skills/engineering/test/SKILL.md` (≤ 120 lines) and `agents/openai.yaml` linking `references/adversarial-testing.md`, `.rules/typescript/api/testing.md`, `.rules/typescript/database/testing-data-access-layer.md`, and `architect-agent`.
- [x] `02.3` — Create `.skills/engineering/review/references/review-checklist.md` detailing layer-by-layer `.rules/typescript/` & `.principles/` checks, bug/security checks, modularity/scalability smells, `DESIGN.md` UI audit, and auto-fix vs. escalate rules.
- [x] `02.4` — Create `.skills/engineering/review/SKILL.md` (≤ 120 lines) and `agents/openai.yaml` linking `references/review-checklist.md`, `refactor`, `test`, and `architect-agent`.
- [x] `02.5` — Wire `test` and `review` links into `.skills/productivity/execute/SKILL.md` and register both skills in `.agents/architect-agent/AGENT.md`.

## Verification

- **Checks:** `wc -l .skills/engineering/test/SKILL.md .skills/engineering/review/SKILL.md .skills/productivity/execute/SKILL.md && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm all `SKILL.md` files are ≤ 120 lines, zero orphaned `references/*.md`, valid `openai.yaml` metadata, and 0 findings under `pnpm validate:strict`.

## Risks & Rollback

- Keep `references/adversarial-testing.md` and `references/review-checklist.md` lean and actionable so `test/SKILL.md` and `review/SKILL.md` stay well under 120 lines. Rollback via `rm -rf .skills/engineering/test .skills/engineering/review && git checkout -- .skills/productivity/execute/SKILL.md .agents/architect-agent/AGENT.md`.
