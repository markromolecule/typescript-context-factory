---
title: TypeScript Rules Index
type: index
tags: [rules, typescript, architecture, context-engineering]
---

# TypeScript Engineering Rules (`rules/typescript/`)

Domain-organized TypeScript rules validated against [`schemas/typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json) and bidirectionally cross-referenced with [`principles/`](../../principles/README.md).

## Rule Domains

| Domain                     | Directory                           | Focus                                                                                                                                            |
| -------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| API & Backend              | [`api/`](./api/README.md)           | Operation-first modules, thin controllers/routes, service layer, DTO serialization, dual-surface OpenAPI + `docs/api/` docs, and backend testing |
| Common TypeScript          | [`common/`](./common/README.md)     | Strict type safety, runtime validation, async discipline, typed errors, imports/boundaries, pragmatic design, and project structure              |
| Database (Prisma + Kysely) | [`database/`](./database/README.md) | Hybrid Prisma ORM & Kysely query boundary, schema evolution, cursor/keyset pagination, ESR indexing, and data-layer testing                      |
| Hooks & Client State       | [`hooks/`](./hooks/README.md)       | Composable custom hooks, TanStack Query (`query-hooks`, `mutation-hooks`), and minimal Zustand client stores                                     |
| UI & Frontend Craft        | [`ui/`](./ui/README.md)             | Anti-slop frontend styling (`DESIGN.md`), component organization, accessible forms, overlays/dialogs, and async interaction feedback             |

<!-- factory-index:start -->

### Generated coverage links

- [`api`](api)
- [`common`](common)
- [`database`](database)
- [`hooks`](hooks)
- [`ui`](ui)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/README.md`](../README.md)
- **Sibling Rules:** [`rules/global/`](../global/README.md)
- **Governing Principles:** [`principles/`](../../principles/README.md) (bidirectional links verified by [`cross-references.ts`](../../scripts/lib/validators/cross-references.ts))
- **Schema Contract:** [`schemas/typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json)
- **Consumed By Agents & Skills:** [`agents/`](../../agents/README.md), [`review`](../../skills/engineering/review/SKILL.md), [`refactor`](../../skills/engineering/refactor/SKILL.md), [`test`](../../skills/engineering/test/SKILL.md), [`ui-ux`](../../skills/engineering/ui-ux/SKILL.md)
