---
name: type-safety
description: Enforce strict type safety, exhaustiveness checking, branded identifiers, and disciplined narrowing while banning any and unsafe assertions.
scope: TypeScript files, type definitions, generic utilities, and type guards.
appliesTo: ["**/*.ts", "**/*.tsx"]
layers: ["common", "services", "models", "controllers"]
principles:
  [
    "principles/open-closed.md",
    "principles/liskov-substitution.md",
    "principles/kiss.md",
  ]
alwaysApply: true
---

# Type Safety

## Strict typing standards

- Ban `any` in authored code, including aliases and generic arguments. Use `unknown` and validate before consumption. Enforce explicit any and unsafe assignments, calls, member access, and returns with configured TypeScript-aware lint rules; strict tsc alone does not ban explicit any.
- Avoid loose `Object`, `object`, or `{}` types. Use `Record<string, unknown>` or explicit typed schemas.
- Enable and adhere to strict compiler settings (`strict: true`, `noImplicitAny: true`, `strictNullChecks: true`, `noUncheckedIndexedAccess: true`).
- Use `satisfies` to validate that an expression matches a type contract without widening literal types or losing exact property inference.
- Distinguish absent properties from explicit undefined when the contract requires it. Adopt exactOptionalPropertyTypes through a scoped migration; do not silently change compiler settings across unrelated packages.
- Do not silence errors with ts-ignore, ts-nocheck, double casts, or broad lint disables. A narrow ts-expect-error needs a documented reason and regression evidence; negative type tests may use it to assert an expected error.

## Discriminated unions and exhaustiveness

- Model complex domain states, action types, and lifecycle statuses as discriminated unions with a common literal discriminator (e.g. `type: "idle" | "loading" | "success" | "error"`).
- Ensure all `switch` or conditional branches handling discriminated unions are exhaustive. Use an unreachable `assertNever(value: never): never` utility in default branches to fail at compile time when new union variants are added.

## Type assertions and casting discipline

- Forbid type assertions (`as Type`) for bypassing type checking. Only permit a narrow assertion inside a dedicated boundary parser/constructor immediately after runtime validation (or in negative test fixtures).
- Restrict `as const` to immutable value definitions, literal arrays, and configuration maps.
- Avoid non-null assertions (`!`). Use explicit null-checking conditionals, fallback defaults (`??`), or invariant assertion functions that provide runtime failure diagnostics.
- When narrowing types, write custom type predicates (`function isUser(val: unknown): val is User`) with runtime validation checks rather than arbitrary casts.

## Branded and nominal identifiers

- Use branded/nominal types (e.g., `type UserId = string & { readonly __brand: unique symbol }`) at domain and service boundaries when mixing distinct entity IDs (`UserId` vs. `OrderId`) is a real risk; convert at DTO/repository edges rather than fighting ORM-generated row types.
- Provide typed constructor/parsing helpers for branded types at application boundaries.

## Generics discipline

- Use generics only when a function or component operates uniformly over multiple types while preserving relationship between inputs and outputs.
- Avoid overly speculative or deeply recursive type acrobatics that degrade `tsc` compiler performance and obscure IDE error messages.
- Always provide sensible default type parameters where applicable (`<T = unknown>`).

## Governing Principles

- [Open/Closed Principle](../../../principles/open-closed.md) — Model closed domain states with discriminated unions and `assertNever` exhaustiveness checks so new variants safely enforce updates at compile time.
- [Liskov Substitution Principle](../../../principles/liskov-substitution.md) — Preserve behavioral and type-contract soundness by prohibiting `any`, unsafe `as Type` casts, and silent type suppressions.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Keep generics focused on real uniform type relationships and ban speculative, deeply recursive type acrobatics.
