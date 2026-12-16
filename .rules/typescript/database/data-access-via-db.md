---
name: data-access-via-db
description: Keep Kysely database access explicit, transaction-aware, parameterized, index-aligned, and isolated from transport concerns.
scope: Repositories, query functions, transactions, persistence mapping, query optimization, and database errors.
appliesTo:
  ["src/**/db/**/*.ts", "src/**/repositories/**/*.ts", "**/*.repository.ts"]
layers: ["database", "data"]
principles:
  [
    ".principles/single-responsibility.md",
    ".principles/dependency-inversion.md",
    ".principles/interface-segregation.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
  ]
alwaysApply: true
---

# Data Access via Database

- Use the shared Kysely `DB` type generated from Prisma schema metadata.
- Accept a `Kysely<DB>` or transaction dependency instead of importing a hidden global when atomic composition is needed.
- Select explicit columns at public boundaries; strictly avoid schema coupling or memory bloat through `selectAll`.
- Keep queries parameterized and express dynamic filters strictly with the Kysely query builder.
- Follow `query-optimization-and-pagination.md` for cursor/keyset pagination, limit enforcement, and ESR composite index alignment.
- Return domain-oriented results and define not-found semantics explicitly (`undefined`, `null`, or a domain error).
- Use transactions for multi-write invariants; pass the transaction through every participating function. Keep transactions free of external I/O or sleep operations.
- Translate only known constraint failures; preserve unexpected database errors for centralized handling.
- Do not put HTTP response logic or cross-domain orchestration in the data access layer.

Test query behavior, empty results, constraints, transaction rollback, and soft-delete visibility against an isolated database when SQL semantics matter.

## Governing Principles

- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Keep the data-access layer focused on persistence and query mechanics, free of HTTP response logic or cross-domain orchestration.
- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Accept `Kysely<DB>` or transaction handles explicitly instead of hidden globals to support atomic composition and isolated testing.
- [Interface Segregation Principle](../../../.principles/interface-segregation.md) — Select explicit columns at public boundaries and prohibit `selectAll()` so callers never couple to unrelated table columns.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Use Kysely's fluent query-builder chains (documented fluent-pipeline exception) while returning domain-oriented values instead of exposing raw persistence internals.
