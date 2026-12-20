---
title: TypeScript Database Rules Index
type: index
tags: [rules, typescript, database, prisma, kysely]
---

# Database Rules (`rules/typescript/database/`)

Hybrid **Prisma ORM + Kysely** persistence rules covering schema evolution, standard CRUD vs. complex SQL boundaries, cursor/keyset pagination, ESR composite indexing, and isolated data-layer testing.

## Rules

<!-- factory-index:start -->

| Entry                                                                          | Summary                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`data-access-via-db.md`](data-access-via-db.md)                               | Keep Prisma and Kysely database access explicit, transaction-aware, parameterized, index-aligned, and isolated from transport concerns.                                               |
| [`kysely-queries.md`](kysely-queries.md)                                       | Use Kysely with generated prisma-kysely types for complex SQL queries, dynamic filters, CTEs, aggregations, high-volume pagination, and bulk mutations.                               |
| [`prisma-orm.md`](prisma-orm.md)                                               | Use Prisma Client as the default ORM for standard CRUD, simple lookups, and standard transactions with explicit field selection and safe escalation to Kysely.                        |
| [`query-optimization-and-pagination.md`](query-optimization-and-pagination.md) | Enforce high-performance database querying across hybrid Prisma/Kysely boundaries, cursor/keyset pagination, bounded limits, ESR composite indexing, and isolated facet aggregations. |
| [`schema-db.md`](schema-db.md)                                                 | Evolve Prisma schemas and migrations while generating accurate Prisma Client and Kysely runtime types.                                                                                |
| [`testing-data-access-layer.md`](testing-data-access-layer.md)                 | Verify database and API adapters at the boundary with isolated, deterministic tests.                                                                                                  |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`api/`](../api/README.md) (service & DTO handoff), [`common/`](../common/README.md) (validation & error handling)
- **Governing Principles & ADRs:** [`principles/`](../../../principles/README.md), [`ADR-0005`](../../../docs/adr/ADR-0005-hybrid-prisma-kysely-database-rules.md)
- **Owner Agent & Skills:** [`db-agent`](../../../agents/db-agent/AGENT.md), [`test`](../../../skills/engineering/test/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md)
