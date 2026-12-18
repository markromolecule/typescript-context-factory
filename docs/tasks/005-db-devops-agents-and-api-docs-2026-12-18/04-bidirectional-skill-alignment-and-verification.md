---
title: "Bidirectional Skill Alignment & Full Verification"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/005-db-devops-agents-and-api-docs"
base_commit: "10af652"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, skills, validation, cross-references]
---

# Phase 04: Bidirectional Skill Alignment & Full Verification

## Objective

- Wire bidirectional Markdown links from the aligned existing workflow `SKILL.md` files to `.agents/db-agent/AGENT.md` and `.agents/devops-agent/AGENT.md` while keeping every `SKILL.md` ≤ 120 lines, then run full strict repository validation, typecheck, formatting, and dry-run skill sync.

## Prerequisites

- Phase 03 completed (`db-agent` and `devops-agent` declare their aligned `skills:` arrays).
- Active branch must match `feat/005-db-devops-agents-and-api-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/productivity/context/SKILL.md` — Link [`db-agent`](../../../.agents/db-agent/AGENT.md) and [`devops-agent`](../../../.agents/devops-agent/AGENT.md) as lazy-loaded specialist consultants.
  - `.skills/engineering/grill-with-docs/SKILL.md` — Link `db-agent` and `devops-agent` as lazy-loaded specialist consultants.
  - `.skills/productivity/adr/SKILL.md` — Link `db-agent` and `devops-agent` as lazy-loaded specialist consultants.
  - `.skills/productivity/execute/SKILL.md` — Link `db-agent` and `devops-agent` and remove stale `(future stubs)` label.
  - `.skills/engineering/test/SKILL.md` — Add `db-agent` as lazy-loaded specialist consultant (isolated DB/migration/query testing).
  - `.skills/engineering/review/SKILL.md` — Add `db-agent` and `devops-agent` as lazy-loaded specialist consultants (hybrid Prisma/Kysely, indexing, CI/secrets/deploy hygiene).
  - `.skills/productivity/ship/SKILL.md` — Add `devops-agent` as lazy-loaded specialist consultant (CI, secrets hygiene, release/rollback readiness).
- **Out of Scope:**
  - Creating new skills under `.skills/` or changing `scripts/` validators.
- **Applicable Rules & Principles:** [`scripts/lib/validators/cross-references.ts`](../../../scripts/lib/validators/cross-references.ts), [`scripts/lib/validators/skill-integrity.ts`](../../../scripts/lib/validators/skill-integrity.ts).

## Tasks

- [x] 4.1 — Update `Agent Role Ownership` specialist consultant links in `context`, `grill-with-docs`, `adr`, `execute`, `test`, `review`, and `ship` `SKILL.md` files to match `db-agent` & `devops-agent` `skills:` lists 1:1.
- [x] 4.2 — Verify every touched `SKILL.md` remains strictly `≤ 120` lines.
- [x] 4.3 — Run full verification suite (`pnpm validate:strict`, `pnpm typecheck`, `pnpm format:check`, `pnpm sync-skills -- --targets all --dry-run`) and fix any formatting or validator findings.

## Verification

- **Checks:** `pnpm validate:strict && pnpm typecheck && pnpm format:check && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** Zero schema errors, zero bidirectional `agent <-> skill` or `principle <-> rule` findings, zero broken Markdown links, all `SKILL.md` ≤ 120 lines, and clean dry-run skill export.

## Risks & Rollback

- Any mismatch between `AGENT.md` `skills:` and `SKILL.md` links fails `validate:strict` immediately, acting as an automated safety net. Revert touched `SKILL.md` files via `git checkout -- .skills/`.
