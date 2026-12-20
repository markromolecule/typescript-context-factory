---
id: factoryprinciples.liskov-substitution
title: Liskov Substitution Principle
type: concept
status: active
scope: [software-architecture, context-factory, clean-code]
owner: Mark Joseph C. Livado
authority: canonical
created: 2026-08-23
lastVerified: 2026-10-17
reviewAfter: 2027-04-17
appliesTo:
  - rules/typescript/api/testing.md
  - rules/typescript/common/error-handling.md
  - rules/typescript/common/type-safety.md
  - rules/typescript/database/testing-data-access-layer.md
  - rules/typescript/ui/testing-ui.md
supersedes: []
sources:
  - "Barbara Liskov & Jeannette Wing — A Behavioral Notion of Subtyping, ACM TOPLAS (1994)"
  - "Robert C. Martin — Clean Architecture (2017), Ch. 9: LSP"
tags: [solid, lsp, liskov-substitution, architecture, principles]
---

# Liskov Substitution Principle (LSP)

The **Liskov Substitution Principle** asserts that objects of a superclass or implementors of an interface should be **replaceable with instances of their subclasses or alternative implementations without altering the correctness or behavioral invariants of the program**.

## Core Mental Model & Definition

Formulated by Barbara Liskov in 1987:

> _"If $S$ is a subtype of $T$, then objects of type $T$ may be replaced with objects of type $S$ without altering any of the desirable properties of the program (correctness, task performed, etc.)."_

LSP extends beyond simple static type checking: it governs **behavioral subtyping** and semantic contracts.

## Behavioral Subtyping Contract Rules

When implementing an interface or extending a base class:

| Contract Dimension           | LSP Requirement                                    | Anti-Pattern Violation                                                                              |
| :--------------------------- | :------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| **Preconditions**            | Cannot be strengthened in the subtype              | Subclass requires additional setup or tighter validation arguments than the base interface declares |
| **Postconditions**           | Cannot be weakened in the subtype                  | Subclass returns `null`, empty data, or omits side-effects guaranteed by base contract              |
| **Invariants**               | All invariants of supertype must be preserved      | Subclass mutates state in an unconstrained manner violating base lifecycle                          |
| **Exception / Error Safety** | Subtype must not throw unexpected unchecked errors | Subclass throws `NotSupportedError` or `UnimplementedError` for interface methods                   |
| **Return Type Covariance**   | Subtype return types must be narrower or equal     | Subtype returns a wider, unhandled type union                                                       |
| **Parameter Contravariance** | Subtype parameter types must be wider or equal     | Subtype narrows acceptable parameter types                                                          |

## Invariants & Rules in TypeScript

1. **No Throwing `NotSupportedError`:** If a subtype throws an error indicating that an interface method is not supported (e.g. `ReadOnlyFile` implementing `File.write()`), the interface is poorly segregated and violates LSP.
2. **Predictable Side Effects & Result Semantics:** An in-memory mock repository used in tests must exhibit identical business validation semantics, filtering behavior, and error results as the real database-backed repository.
3. **Avoid Subtype Type-Checking (`instanceof` branching):** If calling code must check `if (service instanceof SpecializedService)` to handle specific behaviors, polymorphism is broken and LSP is violated.

## Cross-References

- [Backend Testing](../rules/typescript/api/testing.md)
- [Error Handling and Result Types](../rules/typescript/common/error-handling.md)
- [Type Safety](../rules/typescript/common/type-safety.md)
- [Testing Data Access](../rules/typescript/database/testing-data-access-layer.md)
- [Frontend and UI Testing](../rules/typescript/ui/testing-ui.md)
