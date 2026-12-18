---
name: service-layer
description: Place multi-step business workflows and invariants in testable services with explicit dependencies.
scope: Application services, use cases, business orchestration, and domain error handling.
appliesTo: ["**/*.service.ts"]
layers: ["services"]
principles:
  [
    ".principles/single-responsibility.md",
    ".principles/dependency-inversion.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
    ".principles/kiss.md",
  ]
alwaysApply: false
---

# Service Layer

- Create a service when an operation coordinates multiple boundaries, owns a business invariant, requires a transaction, or has reusable policy. A simple read without policy, authorization-sensitive decisions, or orchestration may use controller-to-data directly; do not add a pass-through service.
- Accept dependencies explicitly and keep framework request/response objects outside services.
- Put commands and policy-bearing reads behind a service or policy boundary; tenant and authorization decisions must not be bypassed by a controller-to-data shortcut.
- Model inputs and results around the use case, not database rows or UI state.
- Enforce authorization-sensitive business rules at the correct trusted boundary.
- Accept transaction context explicitly, make its owner clear, and keep all atomic writes on the same transaction.
- Return or throw typed domain errors that controllers can map without string matching.
- Run external side effects after a successful transaction and define compensation or idempotency for retryable workflows.
- Emit structured observability events without sensitive data.

Unit-test policy and orchestration with dependency fakes. Add integration tests when transaction, queue, clock, or external-system behavior is central to correctness.

## Governing Principles

- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Focus each service on cohesive business policy, invariants, and orchestration for a use case without leaking HTTP transport or persistence details.
- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Accept data ports, transaction contexts, and external collaborators explicitly rather than instantiating concrete clients inside services.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Model inputs and calls around domain intent and tell collaborators what operation to run instead of reaching through raw persistence structures.
- [Keep It Simple, Stupid (KISS)](../../../.principles/kiss.md) — Avoid pass-through services for simple, policy-free reads that need no orchestration or transaction boundary.
