---
id: factoryprinciples.single-responsibility
title: Single Responsibility Principle
type: concept
status: active
scope: [software-architecture, context-factory, clean-code]
owner: Mark Joseph C. Livado
authority: canonical
created: 2026-08-23
lastVerified: 2026-10-17
reviewAfter: 2027-04-17
appliesTo:
  - rules/typescript/api/api-documentation.md
  - rules/typescript/api/controllers-and-routes.md
  - rules/typescript/api/data-access-via-api.md
  - rules/typescript/api/dto-and-serialization.md
  - rules/typescript/api/module-architecture.md
  - rules/typescript/api/service-layer.md
  - rules/typescript/api/testing.md
  - rules/typescript/common/async-discipline.md
  - rules/typescript/common/monorepo-turborepo.md
  - rules/typescript/common/observability-and-logging.md
  - rules/typescript/common/project-structure.md
  - rules/typescript/common/runtime-validation.md
  - rules/typescript/common/security-and-auth.md
  - rules/typescript/database/data-access-via-db.md
  - rules/typescript/database/kysely-queries.md
  - rules/typescript/database/prisma-orm.md
  - rules/typescript/database/query-optimization-and-pagination.md
  - rules/typescript/database/schema-db.md
  - rules/typescript/hooks/custom-hooks.md
  - rules/typescript/hooks/mutation-hooks.md
  - rules/typescript/hooks/query-hooks.md
  - rules/typescript/hooks/zustand-store.md
  - rules/typescript/ui/code-organization.md
  - rules/typescript/ui/dialogs-and-overlays.md
  - rules/typescript/ui/forms-and-validation.md
  - rules/typescript/ui/interaction-feedback.md
  - rules/typescript/ui/testing-ui.md
supersedes: []
sources:
  - "Robert C. Martin — Clean Architecture (2017), Ch. 7: SRP"
  - "David L. Parnas — On the Criteria To Be Used in Decomposing Systems into Modules, CACM (1972)"
tags: [solid, srp, single-responsibility, architecture, principles]
---

# Single Responsibility Principle (SRP)

The **Single Responsibility Principle** asserts that a module, class, function, or component should have **one, and only one, reason to change**.

## Core Mental Model & Definition

In modern software engineering (as formulated by Robert C. Martin), a "reason to change" corresponds to an **actor** or **business stakeholder**:

> _"A module should be responsible to one, and only one, actor."_

When a single unit conflates multiple reasons to change—such as combining database query execution, business calculation, and HTTP response formatting—changes requested by one stakeholder (e.g. database schema change) risk inadvertently breaking features governed by another (e.g. billing calculations).

## Architectural Boundaries & Responsibility Separation

In full-stack TypeScript systems, responsibility boundaries must be partitioned across explicit layers:

| Layer                        | Responsibility                                   | Sole Reason to Change           | Example Symbol                |
| :--------------------------- | :----------------------------------------------- | :------------------------------ | :---------------------------- |
| **Transport / Controller**   | HTTP parsing, parameter extraction, status codes | API routing / transport changes | `UserController.register`     |
| **Domain / Service**         | Business policy validation, domain calculations  | Business rule modifications     | `RegistrationService.execute` |
| **Data Access / Repository** | Query generation, database persistence           | Schema / DB storage alterations | `UserRepository.insert`       |
| **UI Presentation**          | DOM rendering, layout, styling tokens            | UX / Visual design changes      | `UserProfileCard.tsx`         |
| **UI State / Logic Hook**    | Async fetching, caching, mutation state          | Client data flow changes        | `useUserProfile.ts`           |

## Invariants & Rules

1. **One Actor per Module:** A file must not serve distinct business actors (e.g., accounting reporting logic and user authentication logic in the same class).
2. **Layer Isolation:** UI components must never perform direct database operations or heavy domain algorithms. Custom hooks or services must isolate state and effects.
3. **Cohesion over Size:** SRP is not merely about line count; high cohesion means all internal methods and fields collaborate toward a single unified purpose.
4. **Refactoring Trigger:** If modifying feature X requires editing a file that is also touched when modifying unrelated feature Y, that file violates SRP and must be decomposed using [`refactor`](../skills/engineering/refactor/SKILL.md).
5. **Cohesion over Artificial File Splits:** SRP mandates responsibility separation by actor and business capability, not arbitrary one-file-per-function fragmentation. For policy-free simple operations, cohesive functions may reside within the same operation module without creating empty pass-through classes or dedicated hooks for trivial local state.

## Cross-References

- [API Documentation](../rules/typescript/api/api-documentation.md)
- [Controllers and Routes](../rules/typescript/api/controllers-and-routes.md)
- [Data Access via API](../rules/typescript/api/data-access-via-api.md)
- [DTO and Serialization](../rules/typescript/api/dto-and-serialization.md)
- [Backend Module Architecture](../rules/typescript/api/module-architecture.md)
- [Service Layer](../rules/typescript/api/service-layer.md)
- [Backend Testing](../rules/typescript/api/testing.md)
- [Async and Concurrency Discipline](../rules/typescript/common/async-discipline.md)
- [Turborepo Monorepo & Shared `@packages` Standard](../rules/typescript/common/monorepo-turborepo.md)
- [Observability, Logging, and Runtime Lifecycle](../rules/typescript/common/observability-and-logging.md)
- [React and Next.js Project Structure](../rules/typescript/common/project-structure.md)
- [Runtime Validation and Boundaries](../rules/typescript/common/runtime-validation.md)
- [Security and Authorization](../rules/typescript/common/security-and-auth.md)
- [Data Access via Database](../rules/typescript/database/data-access-via-db.md)
- [Kysely Complex Queries](../rules/typescript/database/kysely-queries.md)
- [Prisma ORM Usage](../rules/typescript/database/prisma-orm.md)
- [Query Optimization and Pagination](../rules/typescript/database/query-optimization-and-pagination.md)
- [Prisma and Kysely Schema](../rules/typescript/database/schema-db.md)
- [Custom Hooks](../rules/typescript/hooks/custom-hooks.md)
- [Mutation Hooks](../rules/typescript/hooks/mutation-hooks.md)
- [Query Hooks](../rules/typescript/hooks/query-hooks.md)
- [Zustand Stores](../rules/typescript/hooks/zustand-store.md)
- [Frontend Code Organization](../rules/typescript/ui/code-organization.md)
- [Dialogs and Overlays](../rules/typescript/ui/dialogs-and-overlays.md)
- [Forms and Validation](../rules/typescript/ui/forms-and-validation.md)
- [Interaction Feedback](../rules/typescript/ui/interaction-feedback.md)
- [Frontend and UI Testing](../rules/typescript/ui/testing-ui.md)
