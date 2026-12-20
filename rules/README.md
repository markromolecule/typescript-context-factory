---
title: Rules Index
type: index
tags: [rules, principles, context-engineering]
---

# Rules (`rules/`)

Modular Markdown rules that translate canonical engineering principles into concrete, scope-targeted TypeScript and delivery standards for AI coding agents and engineers.

## Categories

| Category         | Directory                               | Schema                                                                  | Purpose                                                                                    |
| ---------------- | --------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Global Rules     | [`global/`](./global/README.md)         | [`global-rule.schema.json`](../schemas/global-rule.schema.json)         | Language-agnostic workflow, 1-3-1 decision, naming, and Conventional Commit / PR standards |
| TypeScript Rules | [`typescript/`](./typescript/README.md) | [`typescript-rule.schema.json`](../schemas/typescript-rule.schema.json) | Domain-scoped TypeScript rules across `api/`, `common/`, `database/`, `hooks/`, and `ui/`  |

<!-- factory-index:start -->

### Generated coverage links

- [`../principles`](../principles)
- [`global`](global)
- [`typescript`](typescript)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Governing Principles:** [`principles/`](../principles/README.md) — every TypeScript rule bidirectionally links its governing principles (`principles` ↔ `appliesTo`), validated by [`cross-references.ts`](../scripts/lib/validators/cross-references.ts).
- **Schema Contracts:** [`schemas/`](../schemas/README.md)
- **Consumed By:** [`agents/`](../agents/README.md) and [`skills/`](../skills/README.md) (especially [`review`](../skills/engineering/review/SKILL.md), [`refactor`](../skills/engineering/refactor/SKILL.md), [`test`](../skills/engineering/test/SKILL.md), [`ui-ux`](../skills/engineering/ui-ux/SKILL.md), and [`ship`](../skills/productivity/ship/SKILL.md))
