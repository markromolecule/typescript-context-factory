---
title: Engineering Principles Index
type: index
tags: [principles, architecture, solid, context-engineering]
---

# Engineering Principles (`principles/`)

Canonical software architecture and clean-code principles that anchor every TypeScript rule, code review, and refactor in this factory. Each principle tracks freshness (`created`, `lastVerified`, `reviewAfter`) and is bidirectionally synced with [`rules/typescript/`](../rules/typescript/README.md) via [`sync-indexes.ts`](../scripts/sync-indexes.ts).

## Canonical Principles

<!-- factory-index:start -->

| Entry                                                                | Summary                            |
| -------------------------------------------------------------------- | ---------------------------------- |
| [`composition-over-inheritance.md`](composition-over-inheritance.md) | Composition over Inheritance       |
| [`dependency-inversion.md`](dependency-inversion.md)                 | Dependency Inversion Principle     |
| [`interface-segregation.md`](interface-segregation.md)               | Interface Segregation Principle    |
| [`kiss.md`](kiss.md)                                                 | Keep It Simple, Stupid (KISS)      |
| [`law-of-demeter-tell-dont-ask.md`](law-of-demeter-tell-dont-ask.md) | Law of Demeter and Tell, Don't Ask |
| [`liskov-substitution.md`](liskov-substitution.md)                   | Liskov Substitution Principle      |
| [`open-closed.md`](open-closed.md)                                   | Open/Closed Principle              |
| [`single-responsibility.md`](single-responsibility.md)               | Single Responsibility Principle    |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Enforced By Rules:** [`rules/typescript/`](../rules/typescript/README.md)
- **Schema Contract:** [`schemas/principles.schema.json`](../schemas/principles.schema.json)
- **Freshness Monitoring:** [`scripts/check-staleness.ts`](../scripts/check-staleness.ts) via [`.github/workflows/daily-maintenance.yml`](../.github/workflows/daily-maintenance.yml)
- **Applied In Skills:** [`review`](../skills/engineering/review/SKILL.md), [`refactor`](../skills/engineering/refactor/SKILL.md), [`grill-with-docs`](../skills/engineering/grill-with-docs/SKILL.md)
