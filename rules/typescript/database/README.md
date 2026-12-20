---
title: TypeScript Database Rules Index
type: index
tags: [rules, typescript, database, prisma, kysely]
---

# Database Rules (`rules/typescript/database/`)

Hybrid **Prisma ORM + Kysely** persistence rules covering schema evolution, standard CRUD vs. complex SQL boundaries, cursor/keyset pagination, ESR composite indexing, and isolated data-layer testing.

## Rules

| Rule                            | File                                                                             | Summary                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Data Access via DB              | [`data-access-via-db.md`](./data-access-via-db.md)                               | Transaction-aware, parameterized, index-aligned database access isolated from transport layers            |
| Prisma ORM                      | [`prisma-orm.md`](./prisma-orm.md)                                               | Default ORM for standard CRUD, simple lookups, and interactive transactions with explicit field selection |
| Kysely Queries                  | [`kysely-queries.md`](./kysely-queries.md)                                       | Type-safe SQL builder (`prisma-kysely` types) for dynamic filters, CTEs, aggregations, and bulk mutations |
| Query Optimization & Pagination | [`query-optimization-and-pagination.md`](./query-optimization-and-pagination.md) | Cursor/keyset pagination, bounded limits, ESR composite indexes, and isolated facet aggregations          |
| Prisma & Kysely Schema          | [`schema-db.md`](./schema-db.md)                                                 | Safe `schema.prisma` evolution, migrations, and generating synchronized Prisma Client + Kysely types      |
| Testing Data Access Layer       | [`testing-data-access-layer.md`](./testing-data-access-layer.md)                 | Deterministic, isolated boundary tests for repositories, migrations, constraints, and API adapters        |

<!-- factory-index:start -->

### Generated coverage links

- [`data-access-via-db.md`](data-access-via-db.md)
- [`kysely-queries.md`](kysely-queries.md)
- [`prisma-orm.md`](prisma-orm.md)
- [`query-optimization-and-pagination.md`](query-optimization-and-pagination.md)
- [`schema-db.md`](schema-db.md)
- [`testing-data-access-layer.md`](testing-data-access-layer.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`api/`](../api/README.md) (service & DTO handoff), [`common/`](../common/README.md) (validation & error handling)
- **Governing Principles & ADRs:** [`principles/`](../../../principles/README.md), [`ADR-0005`](../../../docs/adr/ADR-0005-hybrid-prisma-kysely-database-rules.md)
- **Owner Agent & Skills:** [`db-agent`](../../../agents/db-agent/AGENT.md), [`test`](../../../skills/engineering/test/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md)
