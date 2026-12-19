---
name: backend-testing
description: Assign focused tests to backend operation boundaries while retaining database and network adapter testing ownership.
scope: Backend operation service, controller, route, data, serializer, public-contract, and architecture tests.
appliesTo:
  [
    "**/src/modules/**/*.test.ts",
    "**/src/modules/**/*.spec.ts",
    "**/src/features/**/*.test.ts",
    "**/src/features/**/*.spec.ts",
    "tests/**/*.test.ts",
    "tests/**/*.spec.ts",
    "**/tests/**/api/**/*.test.ts",
    "**/tests/**/api/**/*.spec.ts",
  ]
layers: ["controllers", "services", "data"]
principles:
  [
    ".principles/liskov-substitution.md",
    ".principles/dependency-inversion.md",
    ".principles/single-responsibility.md",
  ]
alwaysApply: false
---

# Backend Testing

## Operation test discovery

- Co-locate operation tests with the operation and use `.test.ts` by default. Recognize `.spec.ts` when the host has established that suffix; do not silently remove either discovered convention.

## Boundary cases

- Unit-test commands and policy-bearing reads with fake dependencies, including authorization, tenant-sensitive denial, transaction rollback, and side-effect ordering. Do not require a service test for a simple read that has no service or policy boundary.
- Test controllers for malformed input, typed error-to-HTTP mapping, and public response mapping without exercising persistence mechanics.
- Test data functions at their real database or remote boundary for empty results and known constraints. Follow `testing-data-access-layer.md` for isolation and network mechanics.
- Test route middleware, authentication and authorization composition, and controller registration at the integration boundary.
- Test the feature public index against deep-import bypasses and test serialized output for excluded internal fields. Do not require a test for an absent layer.

Keep test mechanics such as migrations, fixtures, network interception, and retry limits in `testing-data-access-layer.md`.

## Governing Principles

- [Liskov Substitution Principle](../../../.principles/liskov-substitution.md) — Ensure fake dependencies used in service unit tests match the validation, authorization, and error semantics of real adapters.
- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Leverage injected dependencies so services can be unit-tested in isolation without real persistence or transport layers.
- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Assign clear test ownership per architectural boundary (controller, service, data, route) and do not require tests for absent layers.
