---
title: TypeScript Rules Index
type: index
tags: [rules, typescript, architecture, context-engineering]
---

# TypeScript Engineering Rules (`rules/typescript/`)

Unified, domain-organized TypeScript rules validated against [`schemas/typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json) and bidirectionally synced with [`principles/`](../../principles/README.md).

## Rule Domains

<!-- factory-index:start -->

| Entry                  | Summary                                                                                                                                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`api`](api)           | Engineering standards for backend TypeScript APIs: thin HTTP transport layers, explicit DTO boundaries, testable service orchestration, dual-surface endpoint documentation, and boundary testing.       |
| [`common`](common)     | Cross-layer TypeScript fundamentals applied across backend services, frontend applications, shared packages, and automation scripts.                                                                     |
| [`database`](database) | Hybrid **Prisma ORM + Kysely** persistence rules covering schema evolution, standard CRUD vs. complex SQL boundaries, cursor/keyset pagination, ESR composite indexing, and isolated data-layer testing. |
| [`hooks`](hooks)       | Standards for React custom hooks, TanStack Query server-state caching and mutations, and minimal Zustand shared client stores.                                                                           |
| [`ui`](ui)             | Frontend architecture, visual craft, testing, and interaction standards that pair with repo-root `DESIGN.md` to prevent generic AI UI slop and enforce accessible, responsive components.                |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/README.md`](../README.md)
- **Sibling Rules:** [`rules/global/`](../global/README.md)
- **Governing Principles:** [`principles/`](../../principles/README.md)
- **Schema Contract:** [`schemas/typescript-rule.schema.json`](../../schemas/typescript-rule.schema.json)
- **Consumed By Agents & Skills:** [`agents/`](../../agents/README.md), [`review`](../../skills/engineering/review/SKILL.md), [`refactor`](../../skills/engineering/refactor/SKILL.md), [`test`](../../skills/engineering/test/SKILL.md), [`ui-ux`](../../skills/engineering/ui-ux/SKILL.md)
