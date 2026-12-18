---
id: factory.principles.interface-segregation
title: Interface Segregation Principle
type: concept
status: active
scope: [software-architecture, context-factory, clean-code]
owner: Mark Joseph C. Livado
authority: canonical
created: 2026-08-23
lastVerified: 2026-10-17
reviewAfter: 2027-04-17
appliesTo:
  [
    ".rules/typescript/api/api-documentation.md",
    ".rules/typescript/api/data-access-via-api.md",
    ".rules/typescript/api/dto-and-serialization.md",
    ".rules/typescript/common/module-and-imports.md",
    ".rules/typescript/database/data-access-via-db.md",
    ".rules/typescript/database/kysely-queries.md",
    ".rules/typescript/database/prisma-orm.md",
    ".rules/typescript/database/query-optimization-and-pagination.md",
    ".rules/typescript/hooks/custom-hooks.md",
    ".rules/typescript/hooks/query-hooks.md",
    ".rules/typescript/hooks/zustand-store.md",
    ".rules/typescript/ui/code-organization.md",
  ]
supersedes: []
sources:
  - "Robert C. Martin — The Interface Segregation Principle, C++ Report (1996)"
  - "Robert C. Martin — Clean Architecture (2017), Ch. 10: ISP"
tags: [solid, isp, interface-segregation, architecture, principles]
---

# Interface Segregation Principle (ISP)

The **Interface Segregation Principle** states that **clients should not be forced to depend upon interfaces, methods, or properties that they do not use**.

## Core Mental Model & Definition

> _"Many client-specific interfaces are better than one general-purpose interface."_ — Robert C. Martin

When an interface becomes a "fat interface" or "header dump" containing dozens of unrelated methods, any change to one method forces all consumers and implementors of that interface to recompile, retest, or implement dummy/no-op methods.

## Segregation in TypeScript & Modern Web Systems

In TypeScript's structural type system and React component architectures, ISP applies to both backend service boundaries and frontend component contracts:

### 1. Role-Specific Backend Interfaces

Instead of one massive `UserService` interface with 20 methods:

- Split into focused role interfaces: `UserReader`, `UserWriter`, `UserAuthenticator`, `UserNotifier`.
- Services implement only what is required, or compose multiple small interfaces when needed (`interface UserService extends UserReader, UserWriter`).

### 2. Lean React Component Props

Instead of passing an entire 30-field `UserRecord` object into an avatar component:

- Define a minimal, segregated prop contract: `interface AvatarProps { src?: string; name: string; size?: "sm" | "md" | "lg"; }`.
- Prevents unnecessary re-renders, tightly coupled mocking in tests, and unintended exposure of sensitive fields.

## Invariants & Rules

1. **No Dummy Implementations:** If a class implementing an interface has empty methods or throws errors for unused methods, the interface MUST be segregated.
2. **Client-Driven Interface Design:** Design interfaces from the perspective of the _consumer_, not the provider.
3. **TypeScript Utility Types:** Utilize `Pick<T, K>` or segregated sub-types to narrow contracts rather than passing full domain models across presentation boundaries.

## Cross-References

- [API Documentation](../.rules/typescript/api/api-documentation.md)
- [Data Access via API](../.rules/typescript/api/data-access-via-api.md)
- [DTO and Serialization](../.rules/typescript/api/dto-and-serialization.md)
- [Module Resolution and Import Discipline](../.rules/typescript/common/module-and-imports.md)
- [Data Access via Database](../.rules/typescript/database/data-access-via-db.md)
- [Kysely Queries](../.rules/typescript/database/kysely-queries.md)
- [Prisma ORM](../.rules/typescript/database/prisma-orm.md)
- [Query Optimization and Pagination](../.rules/typescript/database/query-optimization-and-pagination.md)
- [Custom Hooks](../.rules/typescript/hooks/custom-hooks.md)
- [Query Hooks](../.rules/typescript/hooks/query-hooks.md)
- [Zustand Stores](../.rules/typescript/hooks/zustand-store.md)
- [Frontend Code Organization](../.rules/typescript/ui/code-organization.md)
