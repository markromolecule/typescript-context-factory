---
id: ADR-0005
title: Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules
date: 2026-12-18
status: accepted
owner: architect-agent
featureContext: ../context/db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md
---

# ADR-0005: Hybrid Prisma ORM & Kysely Runtime Boundary with Dedicated Rules

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Existing database rules (`.rules/typescript/database/query-optimization-and-pagination.md:21-23`, `schema-db.md:14`, `data-access-via-db.md:20`) ban Prisma Client at runtime and mandate Kysely for every query. This conflicts with production TypeScript workflows that use **Prisma ORM** for standard CRUD and **Kysely** for complex SQL queries.
- **Constraints:** Rules must stay straightforward, non-contradictory, obey `schemas/typescript-rule.schema.json`, and preserve bidirectional `.principles/` cross-references (`scripts/lib/validators/cross-references.ts:21-80`). Public boundaries must still prohibit raw ORM leaks, unbounded `include` trees, `selectAll()`, and N+1 queries.
- **Success Condition:** Clear, unambiguous guidance on when to use Prisma ORM vs. Kysely, how single-engine transactions stay atomic, and zero contradictions across `.rules/typescript/database/`.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                              | How It Works                                                                                                                                                                                                                            | Pros                                                                                                                              | Cons / Risks                                                                               | Best When                                                          |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| **A. Kysely-Only Runtime (Status Quo)**                             | Prisma owns only `schema.prisma`, migrations, and `prisma-kysely` types; Kysely handles 100% of runtime reads/writes                                                                                                                    | Single query engine; eliminates ORM hydration overhead uniformly                                                                  | Verbose boilerplate for simple CRUD; conflicts with teams standardized on Prisma ORM       | SQL-first teams avoiding ORM abstractions entirely                 |
| **B. Hybrid Prisma ORM + Kysely with Dedicated Cross-Linked Rules** | Add focused `prisma-orm.md` (default CRUD, simple lookups, standard `$transaction`) and `kysely-queries.md` (complex joins, dynamic filters, CTEs, aggregations, high-volume cursor pagination, bulk writes); reconcile shared DB rules | Fast CRUD ergonomics with Prisma + full SQL control with Kysely; clean SRP separation between tool rules and shared DB discipline | Requires explicit boundary & single-engine transaction discipline so teams don't mix pools | TypeScript backends balancing CRUD velocity with complex SQL needs |
| **C. Prisma-Only Runtime (with `$queryRaw` Escape Hatch)**          | Use Prisma Client for all queries and fall back to tagged `$queryRaw` SQL strings for analytics/CTEs                                                                                                                                    | Single runtime dependency (`@prisma/client`); zero `prisma-kysely` generation step                                                | Loses type-safe dynamic filter composition, CTE builders, and compile-time column checks   | Small CRUD apps with rare or static reporting queries              |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option B — Hybrid Prisma ORM + Kysely with Dedicated Cross-Linked Rules (`prisma-orm.md` + `kysely-queries.md`)**.
- **Why:** Matches real production ergonomics without sacrificing SQL safety or performance. Keeping `prisma-orm.md` and `kysely-queries.md` as separate, straightforward rules under `.rules/typescript/database/` preserves SRP and lets each rule explicitly state its escalation boundary (`prisma-orm.md` → `kysely-queries.md` for complex/reporting/bulk SQL; `kysely-queries.md` → `prisma-orm.md` for simple CRUD). Shared cross-cutting rules (`schema-db.md`, `data-access-via-db.md`, `query-optimization-and-pagination.md`) stay concise and engine-neutral where appropriate.
- **Transaction Discipline:** Every atomic multi-write transaction stays on **one engine/connection** (Prisma `$transaction` for standard writes; Kysely transaction for complex/bulk writes)—never split a single atomic invariant across separate Prisma and Kysely connections.
- **Governing Principles / Rules:** [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.principles/interface-segregation.md`](../../.principles/interface-segregation.md), [`.principles/dependency-inversion.md`](../../.principles/dependency-inversion.md), [`.principles/kiss.md`](../../.principles/kiss.md).

## 4. Consequences & Migration Impact

- **Positive:** Resolves the runtime Prisma contradiction; provides clear, scannable rules for Prisma (`select` discipline, error translation, avoiding N+1/`include` bloat) and Kysely (explicit `select([...])`, `DB` types, dynamic filters, CTEs, facets).
- **Tradeoffs / Follow-ups:** Update `schema-db.md`, `data-access-via-db.md`, `query-optimization-and-pagination.md`, bidirectional `.principles/*.md` `appliesTo` lists, `.agents/db-agent/AGENT.md`, and `.skills/engineering/review/references/review-checklist.md`.

## 5. Verification Criteria

- `pnpm validate:strict` passes with zero schema or principle/rule cross-reference findings.
- `prisma-orm.md` and `kysely-queries.md` explicitly cross-reference each other's usage boundaries with zero conflicting directives in `schema-db.md`, `data-access-via-db.md`, or `query-optimization-and-pagination.md`.
