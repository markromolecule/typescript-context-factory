---
title: TypeScript Hooks & State Rules Index
type: index
tags: [rules, typescript, hooks, react, zustand, tanstack-query]
---

# Hooks & Client State Rules (`rules/typescript/hooks/`)

Standards for React custom hooks, TanStack Query server-state caching and mutations, and minimal Zustand shared client stores.

## Rules

| Rule           | File                                       | Summary                                                                                                      |
| -------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| Custom Hooks   | [`custom-hooks.md`](./custom-hooks.md)     | Composable hooks with stable referential identities, clean effect lifecycles, and separated UI/state logic   |
| Query Hooks    | [`query-hooks.md`](./query-hooks.md)       | Centralized query keys, typed inputs, deliberate cache policies, prefetching, and UI-independent data access |
| Mutation Hooks | [`mutation-hooks.md`](./mutation-hooks.md) | Typed TanStack Query mutations with safe optimistic updates, deterministic rollback, and narrow invalidation |
| Zustand Store  | [`zustand-store.md`](./zustand-store.md)   | Minimal shared client state with selector-based subscriptions and deterministic reset behavior               |

<!-- factory-index:start -->

### Generated coverage links

- [`custom-hooks.md`](custom-hooks.md)
- [`mutation-hooks.md`](mutation-hooks.md)
- [`query-hooks.md`](query-hooks.md)
- [`zustand-store.md`](zustand-store.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`ui/`](../ui/README.md) (component consumers), [`common/`](../common/README.md) (async, validation, project structure)
- **Governing Principles:** [`principles/`](../../../principles/README.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`review`](../../../skills/engineering/review/SKILL.md), [`refactor`](../../../skills/engineering/refactor/SKILL.md)
