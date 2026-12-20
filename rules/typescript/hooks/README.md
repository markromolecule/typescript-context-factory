---
title: TypeScript Hooks & State Rules Index
type: index
tags: [rules, typescript, hooks, react, zustand, tanstack-query]
---

# Hooks & Client State Rules (`rules/typescript/hooks/`)

Standards for React custom hooks, TanStack Query server-state caching and mutations, and minimal Zustand shared client stores.

## Rules

<!-- factory-index:start -->

| Entry                                    | Summary                                                                                                                                                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`custom-hooks.md`](custom-hooks.md)     | Build focused, composable custom React hooks with stable referential identities, clear lifecycle discipline, and strict separation of UI and state logic. |
| [`mutation-hooks.md`](mutation-hooks.md) | Implement TanStack Query mutations with typed variables, safe optimistic cache updates, deterministic error rollback, and narrow invalidation.            |
| [`query-hooks.md`](query-hooks.md)       | Build stable TanStack Query hooks with centralized keys, typed inputs, deliberate caching, and UI-independent data access.                                |
| [`zustand-store.md`](zustand-store.md)   | Use Zustand for minimal shared client state with selector-based subscriptions and deterministic reset behavior.                                           |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`ui/`](../ui/README.md) (component consumers), [`common/`](../common/README.md) (async, validation, project structure)
- **Governing Principles:** [`principles/`](../../../principles/README.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`review`](../../../skills/engineering/review/SKILL.md), [`refactor`](../../../skills/engineering/refactor/SKILL.md)
