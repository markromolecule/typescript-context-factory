---
title: "API Documentation Rule & Review/Ship Wiring"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/005-db-devops-agents-and-api-docs"
base_commit: "10af652"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, api-docs, openapi, scalar, swagger]
---

# Phase 02: API Documentation Rule & Review/Ship Wiring

## Objective

- Implement `ADR-0006` by creating `.rules/typescript/api/api-documentation.md` (enforcing schema-derived OpenAPI 3.1 via Scalar/Swagger + organized `docs/api/README.md` & `docs/api/<domain>/<resource>.md`), updating `.principles/` cross-references, and wiring the new API & DB rules into `review`, `ship`, and `architect-agent`.

## Prerequisites

- Phase 01 completed (`prisma-orm.md` and `kysely-queries.md` exist for `review-checklist.md` links).
- Active branch must match `feat/005-db-devops-agents-and-api-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `.rules/typescript/api/api-documentation.md` (new) — Dual-surface API documentation standard: OpenAPI 3.1 contract (Scalar preferred, Swagger supported, derived from runtime validation schemas) + organized `docs/api/README.md` and `docs/api/<domain>/<resource>.md` (from `.templates/FEATURE-DOC.md`), updated in the same PR/commit.
  - `.principles/single-responsibility.md` & `.principles/interface-segregation.md` — Add `.rules/typescript/api/api-documentation.md` to `appliesTo`.
  - `.skills/engineering/review/references/review-checklist.md` — Add `api-documentation.md`, `prisma-orm.md`, and `kysely-queries.md` checks to Section 2.
  - `.skills/productivity/ship/SKILL.md` — Align Step 1 with `.rules/typescript/api/api-documentation.md` (OpenAPI/Scalar + `docs/api/README.md` + `docs/api/<domain>/<resource>.md`, staying strictly ≤ 120 lines).
  - `.agents/architect-agent/AGENT.md` — Add `.rules/typescript/api/api-documentation.md` to `rules:` frontmatter.
- **Out of Scope:**
  - `db-agent` / `devops-agent` configuration (Phase 03) and skill-to-agent cross-reference links (Phase 04).
- **Applicable Rules & Principles:** [`schemas/typescript-rule.schema.json`](../../../schemas/typescript-rule.schema.json), [`ADR-0006`](../../adr/ADR-0006-dual-surface-api-documentation-standard.md), [`.rules/typescript/api/controllers-and-routes.md`](../../../.rules/typescript/api/controllers-and-routes.md), [`.rules/typescript/api/dto-and-serialization.md`](../../../.rules/typescript/api/dto-and-serialization.md).

## Tasks

- [x] 2.1 — Create `.rules/typescript/api/api-documentation.md` matching `schemas/typescript-rule.schema.json` (`alwaysApply: true` on route/controller/schema globs).
- [x] 2.2 — Update `appliesTo` in `.principles/single-responsibility.md` and `.principles/interface-segregation.md`.
- [x] 2.3 — Update `.skills/engineering/review/references/review-checklist.md` with API documentation and hybrid Prisma/Kysely audit items.
- [x] 2.4 — Align `.skills/productivity/ship/SKILL.md` Step 1 & Quality Gates (preserving `≤ 120` lines) and add `api-documentation.md` to `.agents/architect-agent/AGENT.md`.

## Verification

- **Checks:** `node scripts/validate.ts --json` (confirm 0 findings on `api-documentation.md`, `.principles/*`, `review/SKILL.md`, `ship/SKILL.md`, `architect-agent/AGENT.md`) and `wc -l .skills/productivity/ship/SKILL.md` (≤ 120).
- **Test Cases:** Confirm broken link checks pass for `review-checklist.md`, `ship/SKILL.md`, and `api-documentation.md`.

## Risks & Rollback

- Keep `ship/SKILL.md` lean so adding domain-folder guidance doesn't exceed `MAX_SKILL_LINES = 120`. Revert cleanly via `git checkout` on touched files.
