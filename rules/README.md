---
title: Rules Index
type: index
tags: [rules, principles, context-engineering]
---

# Rules (`rules/`)

Modular Markdown rules that translate canonical engineering principles into concrete, scope-targeted TypeScript and delivery standards for AI coding agents and engineers.

## Categories & Governing Principles

<!-- factory-index:start -->

| Entry                            | Summary                                                                                                                                                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`../principles`](../principles) | Canonical software architecture and clean-code principles that anchor every TypeScript rule, code review, and refactor in this factory. Each principle tracks freshness (`created`, `lastVerified`, `reviewAfter`) and is bidirectionally synced with `rules/typescript/` via `sync-indexes.ts`. |
| [`global`](global)               | Language-agnostic behavioral and delivery rules that govern decision-making, naming, commits, and pull requests across every repository using this factory.                                                                                                                                      |
| [`typescript`](typescript)       | Unified, domain-organized TypeScript rules validated against `schemas/typescript-rule.schema.json` and bidirectionally synced with `principles/`.                                                                                                                                                |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Schema Contracts:** [`schemas/`](../schemas/README.md) (`global-rule.schema.json`, `typescript-rule.schema.json`)
- **Consumed By:** [`agents/`](../agents/README.md) and [`skills/`](../skills/README.md) ([`review`](../skills/engineering/review/SKILL.md), [`refactor`](../skills/engineering/refactor/SKILL.md), [`test`](../skills/engineering/test/SKILL.md), [`ui-ux`](../skills/engineering/ui-ux/SKILL.md), [`ship`](../skills/productivity/ship/SKILL.md))
