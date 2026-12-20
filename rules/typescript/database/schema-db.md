---
name: schema-db
description: Evolve Prisma schemas and migrations while generating accurate Prisma Client and Kysely runtime types.
scope: schema.prisma, prisma.config.ts, migrations, generated DB types, and database package exports.
appliesTo:
  [
    "**/prisma/**/*.prisma",
    "**/src/**/db/**/*.ts",
    "**/packages/db/**/*.ts",
    "**/db/**/*.ts",
  ]
layers: ["database", "data"]
principles: ["principles/single-responsibility.md", "principles/open-closed.md"]
alwaysApply: false
---

# Prisma and Kysely Schema

- Use Prisma as the single source of truth for schema ownership, migrations, and seeders; generate both Prisma Client (standard CRUD per `prisma-orm.md`) and `prisma-kysely` `DB` types (complex SQL per `kysely-queries.md`).
- Keep the `prisma-kysely` generator output inside the database package and never hand-edit generated types.
- Configure connection URLs through `prisma.config.ts` for Prisma 7+; keep secrets out of source control.
- Prefer additive, backward-compatible migrations. Split destructive changes into expand/migrate/contract phases.
- Name models in PascalCase and map physical snake_case names only when required by database conventions.
- Add indexes and unique constraints based on real access patterns and invariants.
- Choose nullability and defaults deliberately; do not hide missing migration/backfill decisions behind defaults.
- Review generated SQL before applying a migration and document data backfills and rollback limitations.

After a schema change, run generation, typecheck all consumers, exercise the migration on disposable data, and update `.env.example` if configuration changed.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Keep schema definition and migration ownership in Prisma while isolating generated Prisma Client and `prisma-kysely` runtime types inside the database package.
- [Open/Closed Principle](../../../principles/open-closed.md) — Favor additive, backward-compatible expand/migrate/contract migrations that evolve schemas safely without breaking running consumers.
