---
title: TypeScript Context Factory
type: index
tags: [context-engineering, typescript, index]
---

# TypeScript Context Factory

A structured **context engineering** repository designed to organize, validate, and reuse engineering principles, behavioral rules, agent specs, skills, templates, and evaluation suites for TypeScript projects.

Instead of relying on ad-hoc prompts or scattered guidelines, this factory treats AI context as version-controlled, schema-validated engineering infrastructure.

---

## Table of Contents

- [What Is Context Engineering?](#what-is-context-engineering)
- [Why Use This for TypeScript Projects?](#why-use-this-for-typescript-projects)
- [Schemas & Frontmatter Contracts](#schemas--frontmatter-contracts)
- [Getting Started](#getting-started)
- [Formatting & Validation](#formatting--validation)
- [Contributing](#contributing)

---

## What Is Context Engineering?

**Context engineering** is the practice of systematically designing, structuring, scoping, and validating the information provided to AI coding agents and LLMs so they consistently produce accurate, idiomatic, and maintainable outputs.

- **Modular files** — Split principles, global rules, agent prompts, and skills into focused Markdown documents.
- **Schema-backed metadata** — Enforce frontmatter contracts with Draft 2020-12 JSON Schemas in `schemas/`.
- **Version-controlled knowledge** — Track ownership, verification dates (`created`, `lastVerified`, `reviewAfter`), and authority levels alongside code.

---

## Why Use This for TypeScript Projects?

- **Encode architectural principles once** — Reuse canonical TypeScript guides in [`.principles/`](.principles/) (SOLID, KISS, Composition over Inheritance, Law of Demeter).
- **Standardize agent workflows** — Organize role-specific agents under [`.agents/`](.agents/) with dedicated `AGENT.md` metadata and `prompts/`.
- **Catch drift automatically** — Validate Markdown frontmatter, skill/agent integrity, cross-references, and `reviewAfter` staleness using zero-build TypeScript scripts in [`scripts/`](scripts/) and automated GitHub Actions (push/PR CI + daily maintenance cron).
- **Consistent formatting** — Format `.ts`, `.md`, and `.json` files with shared Prettier rules (`.prettierrc` + `.prettierignore`).

---

## Schemas & Frontmatter Contracts

All Markdown context documents use YAML frontmatter validated against Draft 2020-12 JSON Schemas in [`schemas/`](schemas/):

| Directory / Files           | Schema                                                                       | Key Fields                                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `.principles/*.md`          | [`schemas/principles.schema.json`](schemas/principles.schema.json)           | `id`, `title`, `type`, `status`, `scope`, `owner`, `authority`, `created`, `lastVerified`, `reviewAfter`, `sources` |
| `.rules/global/*.md`        | [`schemas/global-rule.schema.json`](schemas/global-rule.schema.json)         | `name`, `description`, `scope`, `appliesTo`, `layers`, `alwaysApply`, `tags`                                        |
| `.rules/typescript/**/*.md` | [`schemas/typescript-rule.schema.json`](schemas/typescript-rule.schema.json) | `name`, `description`, `scope`, `appliesTo`, `layers`, `principles`, `alwaysApply`                                  |
| `.agents/*/AGENT.md`        | [`schemas/agent.schema.json`](schemas/agent.schema.json)                     | `name`, `title`, `role`, `description`, `aliases`, `skills`, `workflows`, `rules`                                   |
| `.skills/**/SKILL.md`       | [`schemas/skill.schema.json`](schemas/skill.schema.json)                     | `name`, `description`, `compatibility`, `disable-model-invocation`, `tags`                                          |
| `.evals/**/*.json`          | [`schemas/eval.schema.json`](schemas/eval.schema.json)                       | `id`, `title`, `description`, `targetSkills`, `targetAgents`, `targetRules`, `scenarios`                            |
| `README.md`, `**/README.md` | [`schemas/index.schema.json`](schemas/index.schema.json)                     | `title`, `type: index`, `tags`                                                                                      |

---

## Getting Started

Requires **Node.js >= 22.18** and **pnpm**:

```bash
git clone https://github.com/markromolecule/typescript-context-factory.git
cd typescript-context-factory
pnpm install
```

---

## Formatting & Validation

```bash
pnpm typecheck          # Run strict TypeScript type-checking (no build step)
pnpm validate           # Validate schemas, integrity & cross-refs across all docs
pnpm validate:strict    # Fail with exit code 1 on any schema or integrity violation
pnpm check:staleness    # Flag overdue principle reviewAfter dates & stalled contexts
pnpm sync-skills        # Export flat skills with portable links to AI client folders
pnpm format             # Format .ts, .md, and .json files with Prettier
pnpm format:check       # Verify Prettier formatting without writing changes
```

---

## Contributing

1. Keep every context document modular and aligned with its schema in [`schemas/`](schemas/).
2. Run `pnpm typecheck`, `pnpm validate:strict`, `pnpm check:staleness`, and `pnpm format:check` before committing.
3. Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g., `feat:`, `docs:`, `chore:`).
