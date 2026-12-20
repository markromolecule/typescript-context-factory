---
title: TypeScript Common Rules Index
type: index
tags: [rules, typescript, common, type-safety]
---

# Common TypeScript Rules (`rules/typescript/common/`)

Cross-layer TypeScript fundamentals applied across backend services, frontend applications, shared packages, and automation scripts.

## Rules

<!-- factory-index:start -->

| Entry                                                          | Summary                                                                                                                                                                                |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`async-discipline.md`](async-discipline.md)                   | Prevent floating promises, eliminate async waterfalls, enforce AbortSignal propagation, protect connection pools, and ensure deterministic concurrency control.                        |
| [`error-handling.md`](error-handling.md)                       | Standardize typed error representations, Result patterns for predictable domain failures, and safe catch-block handling.                                                               |
| [`module-and-imports.md`](module-and-imports.md)               | Standardize module boundary imports, enforce verbatim type imports, maintain path aliases, and prevent circular dependencies.                                                          |
| [`monorepo-turborepo.md`](monorepo-turborepo.md)               | Standardize Turborepo monorepo shared packages (`packages/*`) consumed by `apps/*` with strict one-way dependency graphs, public package exports, and cache-safe pipelines.            |
| [`observability-and-logging.md`](observability-and-logging.md) | Standardize structured JSON logging with correlation IDs, PII/secret redaction, liveness/readiness health endpoints, and graceful shutdown in TypeScript services.                     |
| [`pragmatic-design.md`](pragmatic-design.md)                   | Enforce pragmatic TypeScript design: YAGNI, KISS, composition over inheritance, and unified Law of Demeter / tell-don't-ask with explicit DTO and boundary exceptions.                 |
| [`project-structure.md`](project-structure.md)                 | Structure React, Next.js, Vite, and Astro applications using feature slices, standardized subfolder conventions, and strict rendering boundaries.                                      |
| [`runtime-validation.md`](runtime-validation.md)               | Mandate runtime validation at all I/O boundaries, infer TypeScript types directly from schemas, and handle parsing errors safely.                                                      |
| [`security-and-auth.md`](security-and-auth.md)                 | Enforce server-side authentication, tenant-scoped authorization, safe output/injection hygiene, webhook signature verification, and secret/PII redaction across TypeScript boundaries. |
| [`type-safety.md`](type-safety.md)                             | Enforce strict type safety, exhaustiveness checking, branded identifiers, and disciplined narrowing while banning any and unsafe assertions.                                           |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Sibling Domains:** [`api/`](../api/README.md), [`database/`](../database/README.md), [`hooks/`](../hooks/README.md), [`ui/`](../ui/README.md)
- **Governing Principles:** [`principles/`](../../../principles/README.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`review`](../../../skills/engineering/review/SKILL.md), [`refactor`](../../../skills/engineering/refactor/SKILL.md)
