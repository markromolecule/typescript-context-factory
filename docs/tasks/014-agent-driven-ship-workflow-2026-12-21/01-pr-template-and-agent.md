---
title: "PR Template & Dedicated pr-agent Specification"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/014-agent-driven-ship-workflow"
base_commit: "8e4fc7a"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, template, agent]
---

# Phase 01: PR Template & Dedicated `pr-agent` Specification

## Objective

- Author the canonical PR template (`templates/PR.md`) and single-source `agents/pr-agent/AGENT.md` (primary owner of `ship`), and align `architect-agent`, `pm-agent`, and `devops-agent` ownership boundaries per `ADR-0014`.

## Prerequisites

- None (first phase).
- Active branch must match `feat/014-agent-driven-ship-workflow` before editing files.

## Scope & Files

- **In Scope:**
  - `templates/PR.md` — new compact PR template (Summary, Linked Context/ADRs/Task, Local & CI Verification Matrix, Risks & Rollback, Merge-Readiness Checklist) plus optional host `.github/pull_request_template.md` guidance.
  - `agents/pr-agent/AGENT.md` — new single-source agent spec owning `ship`, native `git`/`gh` PR & CI iteration loop, review-comment triage, conflict-free base sync, and Merge-Ready stop gate.
  - `agents/architect-agent/AGENT.md` — move `skills/productivity/ship/SKILL.md` from `skills` to `consultedSkills` (or collaborator boundary) and link `pr-agent` handoff cleanly.
  - `agents/pm-agent/AGENT.md` — align `ship` collaboration wording to reference `pr-agent` as primary owner.
  - `agents/devops-agent/AGENT.md` — align `ship` consultation wording to reference `pr-agent` as primary owner.
- **Out of Scope:**
  - `skills/productivity/ship/` (Phase 02).
  - Guides, README index sync, and evals (Phase 03).
  - Any new scripts under `scripts/` (explicitly prohibited by `ADR-0014`).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md)

## Tasks

- [x] `01.1` — Create `templates/PR.md` with lean token budget, verification matrix (local + CI checks), linked Context/ADR/Task pointers, risks/rollback, and Merge-Ready checklist.
- [x] `01.2` — Create `agents/pr-agent/AGENT.md` conforming to `schemas/agent.schema.json` and `ADR-0012` (no `prompts/` folder), listing `skills/productivity/ship/SKILL.md` in `skills` and `rules/global/git-commit.md` (+ `rules/typescript/api/api-documentation.md`) in `rules`.
- [x] `01.3` — Update `agents/architect-agent/AGENT.md`, `agents/pm-agent/AGENT.md`, and `agents/devops-agent/AGENT.md` so ownership and collaboration lines match `ADR-0014` without duplicate or broken links.

## Verification

- **Checks:** `pnpm format:check` (full `pnpm validate:strict` runs immediately after Phase 02 wires `ship/SKILL.md` back to `pr-agent`)
- **Test Cases:** Confirm `agents/pr-agent/AGENT.md` frontmatter satisfies `schemas/agent.schema.json`, has no deprecated `prompts/` directory, and references existing `rules/` paths only.

## Risks & Rollback

- Temporarily unmatched bidirectional `pr-agent ↔ ship/SKILL.md` link between Phase 01 and Phase 02 is resolved immediately in Phase 02 before committing/shipping.
