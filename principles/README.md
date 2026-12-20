---
title: Engineering Principles Index
type: index
tags: [principles, architecture, solid, context-engineering]
---

# Engineering Principles (`principles/`)

Canonical software architecture and clean-code principles that anchor every TypeScript rule, code review, and refactor in this factory.

Each principle tracks ownership and verification freshness (`created`, `lastVerified`, `reviewAfter`) and is bidirectionally linked to its enforcing rules in [`rules/typescript/`](../rules/typescript/README.md).

## Canonical Principles

| Principle                        | File                                                                   | Focus                                                                            |
| -------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Single Responsibility (SRP)      | [`single-responsibility.md`](./single-responsibility.md)               | One clear reason to change per module, service, hook, or component               |
| Open/Closed (OCP)                | [`open-closed.md`](./open-closed.md)                                   | Extend behavior through composition and contracts without modifying stable cores |
| Liskov Substitution (LSP)        | [`liskov-substitution.md`](./liskov-substitution.md)                   | Substitutable abstractions with consistent contracts and error semantics         |
| Interface Segregation (ISP)      | [`interface-segregation.md`](./interface-segregation.md)               | Narrow, client-focused interfaces and DTOs without unused dependencies           |
| Dependency Inversion (DIP)       | [`dependency-inversion.md`](./dependency-inversion.md)                 | High-level policies depend on narrow abstractions rather than concrete adapters  |
| Composition over Inheritance     | [`composition-over-inheritance.md`](./composition-over-inheritance.md) | Prefer explicit functional/object composition over deep class hierarchies        |
| Keep It Simple, Stupid (KISS)    | [`kiss.md`](./kiss.md)                                                 | Favor clear, direct solutions over speculative abstractions                      |
| Law of Demeter / Tell, Don't Ask | [`law-of-demeter-tell-dont-ask.md`](./law-of-demeter-tell-dont-ask.md) | Keep collaborator coupling shallow and push decisions to the data owner          |

<!-- factory-index:start -->

### Generated coverage links

- [`composition-over-inheritance.md`](composition-over-inheritance.md)
- [`dependency-inversion.md`](dependency-inversion.md)
- [`interface-segregation.md`](interface-segregation.md)
- [`kiss.md`](kiss.md)
- [`law-of-demeter-tell-dont-ask.md`](law-of-demeter-tell-dont-ask.md)
- [`liskov-substitution.md`](liskov-substitution.md)
- [`open-closed.md`](open-closed.md)
- [`single-responsibility.md`](single-responsibility.md)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Enforced By Rules:** [`rules/typescript/`](../rules/typescript/README.md) (bidirectional `appliesTo` ↔ `principles` verified by [`cross-references.ts`](../scripts/lib/validators/cross-references.ts))
- **Schema Contract:** [`schemas/principles.schema.json`](../schemas/principles.schema.json)
- **Freshness Monitoring:** [`scripts/check-staleness.ts`](../scripts/check-staleness.ts) flags overdue `reviewAfter` dates daily via [`.github/workflows/daily-maintenance.yml`](../.github/workflows/daily-maintenance.yml)
- **Applied In Skills:** [`review`](../skills/engineering/review/SKILL.md), [`refactor`](../skills/engineering/refactor/SKILL.md), [`grill-with-docs`](../skills/engineering/grill-with-docs/SKILL.md)
