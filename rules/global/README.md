---
title: Global Rules Index
type: index
tags: [rules, global, workflow, context-engineering]
---

# Global Rules (`rules/global/`)

Language-agnostic behavioral and delivery rules that govern decision-making, naming, commits, and pull requests across every repository using this factory.

## Rules

| Rule                     | File                                               | Scope                                                                                                       |
| ------------------------ | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1-3-1 Decision Framework | [`1-3-1-rule.md`](./1-3-1-rule.md)                 | Compare 1 problem, 3 viable options, and 1 recommendation for material architecture choices                 |
| Git Commits & PR Titles  | [`git-commit.md`](./git-commit.md)                 | Enforce Conventional Commits for every commit subject and Pull Request title, plus safe branch/push hygiene |
| Naming Conventions       | [`naming-conventions.md`](./naming-conventions.md) | Predictable domain-intent naming for files, symbols, routes, database objects, and tests                    |

<!-- factory-index:start -->

### Generated coverage links

- [`1-3-1-rule.md`](1-3-1-rule.md)
- [`git-commit.md`](git-commit.md)
- [`naming-conventions.md`](naming-conventions.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/README.md`](../README.md)
- **Sibling Rules:** [`rules/typescript/`](../typescript/README.md)
- **Schema Contract:** [`schemas/global-rule.schema.json`](../../schemas/global-rule.schema.json)
- **Enforced By Skills & CI:** [`adr`](../../skills/productivity/adr/SKILL.md) (`1-3-1-rule.md`), [`ship`](../../skills/productivity/ship/SKILL.md) & [`pr-checks.yml`](../../.github/workflows/pr-checks.yml) (`git-commit.md`)
