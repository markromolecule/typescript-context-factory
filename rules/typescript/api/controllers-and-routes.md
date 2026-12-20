---
name: controllers-and-routes
description: Keep HTTP transport code thin, validated, framework-idiomatic, and separate from business/data logic.
scope: API route declarations, controllers, handlers, middleware, and HTTP response mapping.
appliesTo:
  [
    "**/*.routes.ts",
    "**/*.controller.ts",
    "**/src/**/routers/**/*.ts",
    "**/src/**/routes/**/*.ts",
    "**/app/api/**/*.ts",
    "**/pages/api/**/*.ts",
  ]
layers: ["controllers"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/open-closed.md",
    "principles/dependency-inversion.md",
  ]
alwaysApply: false
---

# Controllers and Routes

## Boundaries

- Define routing, authentication/authorization gates, request parsing, and HTTP response mapping at the transport layer.
- Validate params, query, headers, and body at the boundary with one schema source.
- Delegate business decisions to services and persistence mechanics to data-access functions.
- A controller may call data directly only for a simple read with no business policy, authorization-sensitive decision, or orchestration. A policy-bearing read uses a trusted service or policy boundary.
- Do not leak ORM rows, internal errors, stack traces, or secrets in responses.

## Behavior

- Use framework-native typed handlers for Hono, Express, or the selected framework.
- Return consistent success and error envelopes established by the project.
- Map domain errors to explicit status codes; let unexpected errors reach centralized error handling.
- Make pagination, filtering, sorting, and idempotency behavior explicit.
- Keep route registration discoverable in a resource-level `routes.ts` or framework-equivalent entry point.

## Verification

Test request validation, authorization, success mapping, expected domain errors, and unexpected-error delegation. Prefer handler tests for mapping and integration tests for middleware/routing composition.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Keep routes and controllers strictly focused on HTTP transport, boundary validation, auth gates, and response mapping while delegating business policy to services and persistence to data functions.
- [Open/Closed Principle](../../../principles/open-closed.md) — Extend route behavior through composable middleware rather than modifying core handler logic.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Keep policy-bearing operations behind service abstractions while allowing direct controller-to-data reads only for policy-free queries.
