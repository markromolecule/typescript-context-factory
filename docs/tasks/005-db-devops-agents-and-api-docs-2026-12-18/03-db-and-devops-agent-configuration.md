---
title: "Configure db-agent & devops-agent"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/005-db-devops-agents-and-api-docs"
base_commit: "10af652"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, agents, db-agent, devops-agent]
---

# Phase 03: Configure `db-agent` & `devops-agent`

## Objective

- Populate `.agents/db-agent/` and `.agents/devops-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) conforming to `schemas/agent.schema.json` and `agent-integrity.ts`, and register both specialists in `.agents/README.md`.

## Prerequisites

- Phases 01 and 02 completed (so all `.rules/typescript/database/*` files referenced by `db-agent` exist).
- Active branch must match `feat/005-db-devops-agents-and-api-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `.agents/db-agent/AGENT.md` — Frontmatter (`skills:` mapped to `context`, `grill-with-docs`, `adr`, `execute`, `test`, `review`; `rules:` mapped to all 6 `.rules/typescript/database/*.md`), hybrid Prisma ORM + Kysely ownership, indexing/pagination/migration guardrails.
  - `.agents/db-agent/prompts/system-prompt.md` — Core database engineering specialist instructions (Prisma CRUD vs. Kysely complex SQL, single-engine transactions, ESR indexing, safe migrations, isolated DB tests).
  - `.agents/db-agent/prompts/subagent-invocation.md` — Delegation template for lazy-loaded DB consultation.
  - `.agents/devops-agent/AGENT.md` — Frontmatter (`skills:` mapped to `context`, `grill-with-docs`, `adr`, `execute`, `review`, `ship`), production DevOps scope (GitHub Actions CI/CD, env/secrets hygiene, Vercel/Railway/AWS deploys, observability/healthchecks, release/rollback discipline).
  - `.agents/devops-agent/prompts/system-prompt.md` — Core DevOps specialist instructions tailored to the user's production stack.
  - `.agents/devops-agent/prompts/subagent-invocation.md` — Delegation template for lazy-loaded DevOps consultation.
  - `.agents/README.md` — Register `db-agent` and `devops-agent` under `## Registered Agents`.
- **Out of Scope:**
  - Creating standalone `db` or `devops` skills (explicit non-goal).
  - Editing `.skills/` files (Phase 04).
- **Applicable Rules & Principles:** [`schemas/agent.schema.json`](../../../schemas/agent.schema.json), [`scripts/lib/validators/agent-integrity.ts`](../../../scripts/lib/validators/agent-integrity.ts), [`ADR-0005`](../../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md).

## Tasks

- [x] 3.1 — Write `.agents/db-agent/AGENT.md` and `.agents/db-agent/prompts/{system-prompt,subagent-invocation}.md` matching `ui-ux-agent` / `architect-agent` conventions.
- [x] 3.2 — Write `.agents/devops-agent/AGENT.md` and `.agents/devops-agent/prompts/{system-prompt,subagent-invocation}.md` targeting GitHub Actions, env/secrets hygiene, Vercel/Railway/AWS, observability/healthchecks, and release/rollback discipline.
- [x] 3.3 — Update `.agents/README.md` to list both newly configured specialist agents and their aligned existing skills.

## Verification

- **Checks:** Inspect relative links & frontmatter against `schemas/agent.schema.json` and `agent-integrity.ts` (note: bidirectional skill links are completed in Phase 04 immediately after).
- **Test Cases:** Confirm zero missing prompt files, zero broken relative Markdown links inside `AGENT.md` and `prompts/*.md`, and valid YAML frontmatter with no extra properties.

## Risks & Rollback

- Keep `AGENT.md` frontmatter strictly compliant with `additionalProperties: false` in `schemas/agent.schema.json`. Revert via `git checkout -- .agents/README.md` and cleaning `.agents/{db,devops}-agent/`.
