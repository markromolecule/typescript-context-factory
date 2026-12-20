---
name: kysely-queries
description: Use Kysely with generated prisma-kysely types for complex SQL queries, dynamic filters, CTEs, aggregations, high-volume pagination, and bulk mutations.
scope: Complex SQL query builders, reporting/analytics queries, dynamic filter pipelines, CTEs, aggregations, and bulk Kysely mutations.
appliesTo:
  [
    "**/src/**/db/**/*.ts",
    "**/packages/db/**/*.ts",
    "**/db/**/*.ts",
    "**/src/**/repositories/**/*.ts",
    "**/*.repository.ts",
    "**/*.query.ts",
  ]
layers: ["database", "data"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/interface-segregation.md",
    "principles/dependency-inversion.md",
    "principles/law-of-demeter-tell-dont-ask.md",
  ]
alwaysApply: false
---

# Kysely Complex Queries

## When to Use Kysely

- Use **Kysely** for complex multi-table joins, composable dynamic filters, CTEs/window functions, aggregations and facet counts, high-volume cursor/keyset pagination, and bulk mutations where SQL control matters.
- Stay on [`prisma-orm.md`](./prisma-orm.md) for straightforward single-entity CRUD, unique lookups, and routine domain writes—do not reach for Kysely boilerplate when Prisma is simpler and already optimal.

## Type Safety & Query Construction

- Use the shared `DB` type generated from `schema.prisma` via `prisma-kysely` (see `schema-db.md`); never hand-edit generated types or bypass them with `any`.
- Accept an injected `Kysely<DB>` or `Transaction<DB>` handle explicitly so complex queries compose cleanly inside transactions and isolated tests.
- Select explicit columns (`select(['users.id', 'users.email'])`); strictly prohibit `selectAll()` across tables or joins.
- Keep every dynamic filter parameterized through Kysely's query builder (`$if`, `eb`); never interpolate raw user strings into `sql.raw`.

## Pagination, Indexing & Transactions

- Follow [`query-optimization-and-pagination.md`](./query-optimization-and-pagination.md) for `limit + 1` cursor/keyset pagination, bounded limits, ESR composite indexes, and decoupled facet counts.
- Keep atomic complex/bulk writes inside a single `db.transaction().execute(...)` handle—never split one atomic invariant across separate Kysely and Prisma connections.
- Inspect `EXPLAIN ANALYZE` on multi-join, reporting, and paginated queries to confirm index seeks over sequential scans.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Scope Kysely to complex SQL, reporting, and bulk query workloads while leaving standard CRUD to Prisma ORM.
- [Interface Segregation Principle](../../../principles/interface-segregation.md) — Project explicit columns via `select([...])` and prohibit `selectAll()` so callers never couple to unrelated columns.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Accept `Kysely<DB>` or `Transaction<DB>` handles explicitly instead of hidden globals.
- [Law of Demeter and Tell, Don't Ask](../../../principles/law-of-demeter-tell-dont-ask.md) — Use Kysely's fluent query-builder pipelines (documented fluent-pipeline exception) while returning domain-oriented shapes instead of raw query internals.
