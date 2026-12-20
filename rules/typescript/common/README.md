---
title: TypeScript Common Rules Index
type: index
tags: [rules, typescript, common, type-safety]
---

# Common TypeScript Rules (`rules/typescript/common/`)

Cross-layer TypeScript fundamentals applied across backend services, frontend applications, shared packages, and automation scripts.

## Rules

| Rule                           | File                                               | Summary                                                                                                        |
| ------------------------------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Async & Concurrency Discipline | [`async-discipline.md`](./async-discipline.md)     | Prevent floating promises, avoid async waterfalls, propagate `AbortSignal`, and bound concurrency              |
| Error Handling                 | [`error-handling.md`](./error-handling.md)         | Typed error representations, Result patterns for predictable domain failures, and safe `catch` narrowing       |
| Module & Imports               | [`module-and-imports.md`](./module-and-imports.md) | Explicit module boundaries, `import type` discipline, clean path aliases, and zero circular dependencies       |
| Monorepo & Turborepo           | [`monorepo-turborepo.md`](./monorepo-turborepo.md) | Turborepo `packages/*` shared code tiers, strict DAG & runtime isolation, `"exports"`, and `turbo.json` cache  |
| Pragmatic Design               | [`pragmatic-design.md`](./pragmatic-design.md)     | YAGNI, KISS, composition over inheritance, and Law of Demeter with explicit DTO boundary exceptions            |
| Project Structure              | [`project-structure.md`](./project-structure.md)   | Feature-slice organization and rendering boundaries for React, Next.js, Vite, and Astro apps                   |
| Runtime Validation             | [`runtime-validation.md`](./runtime-validation.md) | Validate all I/O boundaries at runtime, infer TypeScript types from schemas, and handle parse failures cleanly |
| Type Safety                    | [`type-safety.md`](./type-safety.md)               | Strict narrowing, exhaustiveness checks, branded IDs, and banning `any` or unsafe assertions                   |

<!-- factory-index:start -->

### Generated coverage links

- [`async-discipline.md`](async-discipline.md)
- [`error-handling.md`](error-handling.md)
- [`module-and-imports.md`](module-and-imports.md)
- [`monorepo-turborepo.md`](monorepo-turborepo.md)
- [`pragmatic-design.md`](pragmatic-design.md)
- [`project-structure.md`](project-structure.md)
- [`runtime-validation.md`](runtime-validation.md)
- [`type-safety.md`](type-safety.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Sibling Domains:** [`api/`](../api/README.md), [`database/`](../database/README.md), [`hooks/`](../hooks/README.md), [`ui/`](../ui/README.md)
- **Governing Principles:** [`principles/`](../../../principles/README.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`review`](../../../skills/engineering/review/SKILL.md), [`refactor`](../../../skills/engineering/refactor/SKILL.md)
