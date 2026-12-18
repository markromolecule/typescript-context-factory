# Subagent Invocation Template: `db-agent`

Use this template when delegating database design, migration review, hybrid Prisma/Kysely repository work, query tuning, or isolated DB testing to `db-agent`.

```markdown
You are acting as `db-agent` following `.agents/db-agent/prompts/system-prompt.md` and `.rules/typescript/database/`.

## Task Mode

<!-- Choose one: schema-review | query-design | performance-audit | db-test-review -->

- **Mode:** `<schema-review | query-design | performance-audit | db-test-review>`
- **Caller Workflow Stage:** `<context | grill-with-docs | adr | execute | test | review>`

## Inputs (Pointers Only)

- **Feature Context / ADR:** `<docs/context/<feature>/CONTEXT.md or docs/adr/ADR-NNNN-*.md>`
- **Schema & Migrations:** `<prisma/schema.prisma, prisma/migrations/...>`
- **Target Repositories / Queries:** `<path:line pointers>`

## Database Constraints

1. Apply `.rules/typescript/database/prisma-orm.md` for standard CRUD and `.rules/typescript/database/kysely-queries.md` for complex SQL, dynamic filters, CTEs, aggregations, high-volume cursor pagination, and bulk writes.
2. Enforce explicit column projections (Prisma `select` / Kysely `select([...])`), single-engine atomic transactions, ESR composite indexes, and bounded limits.
3. Flag any destructive migration, data-backfill requirement, or storage fork for `adr` approval before editing production schema files.

## Expected Deliverables

- For `schema-review`: Migration safety verdict (expand/migrate/contract check), index recommendations (ESR), and rollback/backfill risks.
- For `query-design`: Prisma vs. Kysely recommendation with explicit projection, transaction handle, and error-translation guidance.
- For `performance-audit`: Compact `Severity | File:Line | Rule | Issue & Fix` table covering N+1s, `selectAll()` / unbounded `include`, missing indexes, and pagination bounds.
- For `db-test-review`: Targeted isolated-DB test cases covering constraints, edge/empty results, pagination, and transaction rollback.
```
