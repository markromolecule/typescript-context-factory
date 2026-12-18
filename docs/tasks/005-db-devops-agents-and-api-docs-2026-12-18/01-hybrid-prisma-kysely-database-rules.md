---
title: "Hybrid Prisma ORM & Kysely Database Rules"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/005-db-devops-agents-and-api-docs"
base_commit: "10af652"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, database, prisma, kysely]
---

# Phase 01: Hybrid Prisma ORM & Kysely Database Rules

## Objective

- Implement `ADR-0005` by creating focused, straightforward `.rules/typescript/database/prisma-orm.md` and `.rules/typescript/database/kysely-queries.md` rules with explicit cross-references and reconciling the existing database rules and `.principles/` bidirectional links.

## Prerequisites

- None.
- Active branch must match `feat/005-db-devops-agents-and-api-docs` before editing files.

## Scope & Files

- **In Scope:**
  - `.rules/typescript/database/prisma-orm.md` (new) — Standard Prisma Client CRUD, explicit `select`, N+1 / unbounded `include` prevention, `$transaction` discipline, Prisma error code translation, and escalation boundary to `kysely-queries.md`.
  - `.rules/typescript/database/kysely-queries.md` (new) — Complex SQL queries using `prisma-kysely` `DB` types, `Kysely<DB>` / `Transaction<DB>` DI, explicit `select([...])` (no `selectAll()`), dynamic filters, joins, CTEs, aggregations/facets, bulk mutations, and boundary back to `prisma-orm.md`.
  - `.rules/typescript/database/schema-db.md` — Reconcile line 14 & governing principles for Prisma schema/migrations + hybrid Prisma Client / Kysely runtime.
  - `.rules/typescript/database/data-access-via-db.md` — Reconcile to engine-neutral repository boundary (explicit Prisma or Kysely DI, single-engine transactions, explicit projections, cross-links to `prisma-orm.md` & `kysely-queries.md`).
  - `.rules/typescript/database/query-optimization-and-pagination.md` — Remove the runtime Prisma Client ban; replace with hybrid Prisma (default CRUD) vs. Kysely (complex/high-volume SQL) boundary.
  - `.principles/{single-responsibility,interface-segregation,dependency-inversion,kiss,law-of-demeter-tell-dont-ask}.md` — Add `prisma-orm.md` and `kysely-queries.md` to matching `appliesTo` arrays.
- **Out of Scope:**
  - API documentation rules (Phase 02), agent configs (Phase 03), and skill files (Phase 04).
- **Applicable Rules & Principles:** [`schemas/typescript-rule.schema.json`](../../../schemas/typescript-rule.schema.json), [`ADR-0005`](../../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/interface-segregation.md`](../../../.principles/interface-segregation.md), [`.principles/dependency-inversion.md`](../../../.principles/dependency-inversion.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] 1.1 — Create `.rules/typescript/database/prisma-orm.md` following `schemas/typescript-rule.schema.json` and existing DB rule style (~35–45 lines).
- [x] 1.2 — Create `.rules/typescript/database/kysely-queries.md` following `schemas/typescript-rule.schema.json` and existing DB rule style (~35–45 lines), clearly cross-referencing `prisma-orm.md`.
- [x] 1.3 — Reconcile `schema-db.md`, `data-access-via-db.md`, and `query-optimization-and-pagination.md` so zero contradictions remain regarding Prisma Client vs. Kysely.
- [x] 1.4 — Update `appliesTo` in every `.principles/*.md` referenced by `prisma-orm.md` and `kysely-queries.md`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check` (note: stub `.agents/{db,devops}-agent` will report until Phase 03/04; inspect JSON output to confirm 0 findings on `.rules/typescript/database/*` and `.principles/*`).
- **Test Cases:** Confirm zero `typescript-rule` schema errors, zero `principle <-> rule` bidirectional mismatches, and zero stale "Never use Prisma Client" / "Kysely as the sole runtime query builder" phrases via grep.

## Risks & Rollback

- Principle/rule bidirectional mismatch fails `validate:strict`; verify every `principles:` entry matches the target principle's `appliesTo:`. Easy to revert via `git checkout -- .rules/typescript/database .principles`.
