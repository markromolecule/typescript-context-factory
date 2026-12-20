---
title: Global Rules Index
type: index
tags: [rules, global, workflow, context-engineering]
---

# Global Rules (`rules/global/`)

Language-agnostic behavioral and delivery rules that govern decision-making, naming, commits, and pull requests across every repository using this factory.

## Rules

<!-- factory-index:start -->

| Entry                                            | Summary                                                                                                                                                                     |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`1-3-1-rule.md`](1-3-1-rule.md)                 | Compare one problem statement, three viable approaches, and one recommendation for material technical decisions.                                                            |
| [`git-commit.md`](git-commit.md)                 | Create focused, reviewable Conventional Commits and Conventional Commit Pull Request titles while shipping repository changes safely without modifying unrelated user work. |
| [`naming-conventions.md`](naming-conventions.md) | Apply predictable TypeScript, file, route, database, and test names while respecting framework conventions.                                                                 |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/README.md`](../README.md)
- **Sibling Rules:** [`rules/typescript/`](../typescript/README.md)
- **Schema Contract:** [`schemas/global-rule.schema.json`](../../schemas/global-rule.schema.json)
- **Enforced By Skills & CI:** [`adr`](../../skills/productivity/adr/SKILL.md) (`1-3-1-rule.md`), [`ship`](../../skills/productivity/ship/SKILL.md) & [`pr-checks.yml`](../../.github/workflows/pr-checks.yml) (`git-commit.md`)
