---
name: query-optimization-and-pagination
description: Enforce high-performance database querying across hybrid Prisma/Kysely boundaries, cursor/keyset pagination, bounded limits, ESR composite indexing, and isolated facet aggregations.
scope: Repositories, query builders, pagination DTOs, multi-table joins, search facets, and query indexes.
appliesTo:
  [
    "**/src/**/db/**/*.ts",
    "**/packages/db/**/*.ts",
    "**/db/**/*.ts",
    "**/src/**/repositories/**/*.ts",
    "**/*.repository.ts",
  ]
layers: ["database", "data"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/interface-segregation.md",
    "principles/kiss.md",
  ]
alwaysApply: false
---

# Query Optimization and Pagination

## Runtime query layer boundary

- Use **Prisma** for schema definitions (`schema.prisma`), migrations, seeders, generated types (`prisma-kysely`), and standard runtime CRUD (`prisma-orm.md`).
- Use **Kysely** (`kysely-queries.md`) for complex multi-table joins, dynamic filters, CTEs/window functions, aggregations/facet counts, high-volume cursor/keyset pagination, and bulk mutations.
- Select explicit columns at public boundaries (Prisma `select` or Kysely `select(['id', 'title', 'status'])`); strictly prohibit `selectAll()`, unbounded nested `include` trees, and N+1 query loops.

## Keyset and cursor pagination

- Default to **cursor/keyset pagination** for all collections, infinite scrolls, public API lists, and datasets exceeding 1,000 rows.
- Build deterministic composite cursor conditions on ordered tuples (e.g. `(created_at, id)`):
  ```sql
  WHERE (created_at < :cursor_created_at)
     OR (created_at = :cursor_created_at AND id < :cursor_id)
  ORDER BY created_at DESC, id DESC
  LIMIT :limit + 1
  ```
- Fetch `limit + 1` records to determine `hasMore` without executing a full-table `COUNT(*)`.
- Allow **offset pagination** only on shallow administrative tables where explicit page jumping is strictly required, with an enforced maximum offset cap (e.g. `offset <= 10,000`) and maximum limit (e.g. `limit <= 100`).

## Limits and dynamic filtering

- Validate and strictly bound all pagination parameters in transport DTO schemas:
  - `limit`: `z.coerce.number().int().min(1).max(100).default(20)`
  - `cursor`: `z.string().optional()`
  - `offset`: `z.coerce.number().int().min(0).max(10000).default(0)`
- Never execute unbounded queries (`SELECT` without `LIMIT`).

## Indexing discipline (The ESR Rule)

- Structure composite database indexes following the **Equality, Sort, Range (ESR)** order:
  1. **Equality (`=`):** Columns matched on exact equality in `WHERE` clauses (e.g., `tenant_id`, `status`).
  2. **Sort (`ORDER BY`):** Columns determining query sort ordering (e.g., `created_at DESC`, `id DESC`).
  3. **Range (`<`, `>`, `BETWEEN`, `IN`):** Columns filtered by inequality or ranges.
- Reject dynamic sorting on arbitrary, unindexed user columns.

## Facets and aggregations

- Decouple item list queries from multi-dimensional facet counts and total row calculations.
- Compute facet counts in separate, dedicated aggregation queries or materialized CTEs rather than scanning the entire table on each pagination request.
- For high-cardinality collections, return approximate or cached counts instead of executing an exact `COUNT(*)` across millions of rows.

## Verification

Test cursor pagination forward and backward traversals, limit boundary capping (`limit=0`, `limit=101`), index seek efficiency via `EXPLAIN ANALYZE`, and empty result handling.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Keep standard CRUD in Prisma (`prisma-orm.md`), route complex SQL and high-volume queries to Kysely (`kysely-queries.md`), and decouple list queries from facet or total count aggregations.
- [Interface Segregation Principle](../../../principles/interface-segregation.md) — Project only required columns (`select`) at public boundaries instead of using `selectAll()` or unbounded `include` trees.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Prefer direct `limit + 1` cursor seeks and ESR-aligned indexes over complex offset scans or full-table `COUNT(*)` queries.
