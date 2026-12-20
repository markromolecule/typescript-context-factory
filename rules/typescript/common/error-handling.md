---
name: error-handling
description: Standardize typed error representations, Result patterns for predictable domain failures, and safe catch-block handling.
scope: Error types, exception boundaries, service responses, and catch blocks.
appliesTo: ["**/*.ts", "**/*.tsx"]
layers: ["common", "services", "controllers"]
principles:
  [
    "principles/liskov-substitution.md",
    "principles/composition-over-inheritance.md",
    "principles/dependency-inversion.md",
  ]
alwaysApply: true
---

# Error Handling and Result Types

## Result patterns vs. typed domain errors

- Prefer explicit Result types (`Result<T, E>` or `{ success: true, data: T } | { success: false, error: E }`) for expected business failures (e.g., `UserNotFound`, `InsufficientFunds`, `InvalidCredentials`).
- Match an established host repository's domain-error convention consistently—do **not** mix `Result` returns and thrown custom domain errors inconsistently inside the same module.
- Reserve exceptions (`throw new Error(...)`) for truly exceptional, unrecoverable system faults (e.g., network partition, disk failure, unexpected database disconnect), or when an established host standardizes on typed domain `Error` subclasses mapped centrally at HTTP boundaries.

## Safe catch blocks and error narrowing

- Always type catch clause variables as `unknown` (`catch (err: unknown)`).
- Narrow caught errors using type guards (e.g. `err instanceof Error`, `isAppError(err)`) before reading `.message`, `.stack`, or custom properties.
- Do not swallow errors silently. If catching an error to rethrow or transform, always attach the original error via `new Error("...", { cause: err })` to preserve the complete causal stack trace.

## Async error propagation

- Ensure unhandled promise rejections are impossible by awaiting or returning promises within `try/catch` or piping through result monads.
- When wrapping third-party SDK calls that reject promises, encapsulate them in an adapter function that maps SDK exceptions to predictable domain Results.

## Governing Principles

- [Liskov Substitution Principle](../../../principles/liskov-substitution.md) — Keep error contracts predictable across implementations by returning consistent typed `Result` failures rather than throwing unexpected unchecked exceptions.
- [Composition over Inheritance](../../../principles/composition-over-inheritance.md) — Apply the documented language-primitive exception when custom domain fault classes extend `Error`, while preferring discriminated `Result` unions over deep exception hierarchies.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Translate third-party SDK exceptions inside boundary adapters so high-level domain services depend only on domain error types.
