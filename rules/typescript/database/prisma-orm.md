---
name: prisma-orm
description: Use Prisma Client as the default ORM for standard CRUD, simple lookups, and standard transactions with explicit field selection and safe escalation to Kysely.
scope: Prisma repositories, Prisma Client queries, interactive transactions, relation projections, and Prisma error translation.
appliesTo:
  [
    "**/src/**/db/**/*.ts",
    "**/packages/db/**/*.ts",
    "**/db/**/*.ts",
    "**/src/**/repositories/**/*.ts",
    "**/*.repository.ts",
    "**/prisma/**/*.ts",
  ]
layers: ["database", "data"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/interface-segregation.md",
    "principles/dependency-inversion.md",
    "principles/kiss.md",
  ]
alwaysApply: false
---

# Prisma ORM Usage

## When to Use Prisma Client

- Default to **Prisma Client** for standard single-entity CRUD (`create`, `update`, `delete`, `upsert`), primary-key or unique lookups, shallow relational reads, and standard domain transactions.
- Escalate to [`kysely-queries.md`](./kysely-queries.md) whenever a query requires complex multi-table joins, composable dynamic filters, CTEs/window functions, aggregations/facet counts, high-volume cursor/keyset pagination, or bulk mutations.

## Query & Projection Discipline

- Pass explicit `select` clauses at repository and public boundaries so callers only receive required fields; avoid returning whole ORM rows by default.
- Never use unbounded nested `include` trees or issue Prisma calls inside loops (N+1); project only needed relation fields or move multi-join reads to Kysely.
- Accept an injected `PrismaClient` or `Prisma.TransactionClient` dependency rather than importing a hidden global when callers compose atomic writes.

## Transactions & Errors

- Keep multi-write domain invariants inside a single Prisma `$transaction` and pass the transaction client (`tx`) to every participating repository function.
- Never mix Prisma and Kysely across separate connections inside the same atomic transaction; keep each atomic unit on one engine (see `data-access-via-db.md`).
- Translate known `Prisma.PrismaClientKnownRequestError` codes (e.g., `P2002` unique conflict, `P2025` record not found) into the host's chosen domain failure representation (`Result` or typed domain error per [`error-handling.md`](../common/error-handling.md)); let unexpected errors propagate.
- Never return raw Prisma models directly from HTTP controllers; map through explicit DTO mappers (`dto-and-serialization.md`).

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Keep Prisma focused on schema ownership and straightforward ORM CRUD while escalating complex SQL workloads to Kysely.
- [Interface Segregation Principle](../../../principles/interface-segregation.md) — Use explicit `select` projections instead of fetching entire records or deep `include` graphs.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Inject `PrismaClient` or `Prisma.TransactionClient` handles explicitly for atomic composition and isolated testing.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Prefer direct, readable Prisma CRUD over hand-written SQL builders for routine entity operations.
