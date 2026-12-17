---
title: "Add FEATURE-DOC Template and Author execute & ship Skills"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/004-autonomous-delivery-pipeline"
base_commit: "14f3017"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, skills, templates, execute, ship]
---

# Phase 01: Add `FEATURE-DOC.md` Template and Author `execute` & `ship` Skills

## Objective

- Create `.templates/FEATURE-DOC.md` (host-first fallback template for API endpoints and feature documentation) and author `.skills/productivity/execute/` and `.skills/productivity/ship/` with valid `agents/openai.yaml` and bidirectional `AGENT.md` skill links.

## Prerequisites

- None (first phase).
- Active branch must match `feat/004-autonomous-delivery-pipeline` before editing files.

## Scope & Files

- **In Scope:**
  - `.templates/FEATURE-DOC.md` — lean documentation template for new HTTP/RPC endpoints (e.g., `POST /api/<feature>`, auth, request/response schemas, status/error codes, curl/TS examples) and non-API features (usage, config, edge cases).
  - `.templates/README.md` — register `FEATURE-DOC.md` in the templates index.
  - `.skills/productivity/execute/SKILL.md` (≤ 120 lines) & `agents/openai.yaml` — continuous Phase 01 → Phase N orchestrator (zero pauses between phases), strict `HEAD === task_branch` guard, 3-attempt circuit-breaker, per-phase targeted verification, automatic chaining to `test → review → ship`.
  - `.skills/productivity/ship/SKILL.md` (≤ 120 lines) & `agents/openai.yaml` — host-first API/feature documentation (`docs/api/<feature>.md` or `docs/features/<feature>.md` fallback from `.templates/FEATURE-DOC.md`), final verification gate, Conventional Commit(s) per `.rules/global/git-commit.md`, pre-authorized push to `origin/<task_branch>` (never `main`, never force-push) + ready PR link/draft option.
  - `.agents/architect-agent/AGENT.md` & `.agents/pm-agent/AGENT.md` — add `execute` & `ship` (`architect-agent`) and `ship` (`pm-agent`) to `skills` frontmatter so bidirectional validation passes immediately.
- **Out of Scope:**
  - Authoring `test` and `review` skills (Phase 02 — avoid linking `test`/`review` via relative filesystem links in `execute` until Phase 02, or create them before running final cross-skill checks; note: `skill-integrity.ts` checks relative Markdown links immediately, so Phase 01 links `execute` → `ship` cleanly and Phase 02 wires `execute` → `test` & `review` links once they exist).
  - Updating `plan/SKILL.md`, `handoff.md`, `AGENT.md` prompts (Phase 03), and `HOME.md` / `.evals/` (Phase 04).
- **Applicable Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`schemas/skill.schema.json`](../../../schemas/skill.schema.json).

## Tasks

- [x] `01.1` — Create `.templates/FEATURE-DOC.md` covering endpoint contracts (`METHOD /path`, auth, request/response schemas, error table, runnable examples) and general feature usage/configuration; add it to `.templates/README.md`.
- [x] `01.2` — Create `.skills/productivity/execute/SKILL.md` (≤ 120 lines) and `agents/openai.yaml` enforcing continuous Phase 01 → N execution, `HEAD === task_branch` guard, per-phase targeted verification, 3-attempt circuit-breaker, and escalation triggers.
- [x] `01.3` — Create `.skills/productivity/ship/SKILL.md` (≤ 120 lines) and `agents/openai.yaml` enforcing host-first documentation (`docs/api/` / `docs/features/` fallback), final verification & secret/dirty-diff guard, Conventional Commits, and `origin/<task_branch>` push (never `main` or force-push).
- [x] `01.4` — Register `.skills/productivity/execute/SKILL.md` & `.skills/productivity/ship/SKILL.md` in `.agents/architect-agent/AGENT.md` and `.skills/productivity/ship/SKILL.md` in `.agents/pm-agent/AGENT.md`.

## Verification

- **Checks:** `wc -l .skills/productivity/execute/SKILL.md .skills/productivity/ship/SKILL.md && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm both new `SKILL.md` files are ≤ 120 lines, pass Draft 2020-12 schema + `openai.yaml` + relative link checks, and pass bidirectional `AGENT.md` ↔ `SKILL.md` validation with 0 findings.

## Risks & Rollback

- Do not add relative Markdown links from `execute/SKILL.md` to `test`/`review` until Phase 02 creates those files (otherwise `skill-integrity.ts` flags broken links in Phase 01). Rollback via `rm -rf .templates/FEATURE-DOC.md .skills/productivity/execute .skills/productivity/ship && git checkout -- .templates/README.md .agents/`.
