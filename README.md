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
- [Repository Structure](#repository-structure)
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

- **Encode architectural principles once** — Reuse canonical TypeScript guides in [`.rules/principles/`](.rules/principles/) (SOLID, KISS, Composition over Inheritance, Law of Demeter).
- **Standardize agent workflows** — Organize role-specific agents under [`.agents/`](.agents/) with dedicated `AGENT.md` metadata and `prompts/`.
- **Catch drift automatically** — Validate Markdown frontmatter against `schemas/*.schema.json` using the TypeScript CLI in [`app/src/`](app/src/).
- **Consistent formatting** — Format `.ts`, `.md`, and `.json` files with shared Prettier rules (`.prettierrc` + `.prettierignore`).

---

## Repository Structure

```text
typescript-context-factory/
├── .agents/                           # Role-specific agent definitions & prompt templates
│   ├── README.md
│   └── ux-agent/
│       ├── AGENT.md                   # Validated by schemas/agent.schema.json
│       └── prompts/
│           ├── subagent-invocation.md
│           └── system-prompt.md
├── .evals/                            # Evaluation suites, fixtures, and rubrics
│   └── README.md
├── .github/                           # GitHub automation
│   └── dependabot.yaml
├── .rules/                            # Behavioral rules and canonical principles
│   ├── README.md
│   ├── global/                        # Cross-cutting rules (schemas/global-rule.schema.json)
│   │   ├── 1-3-1-rule.md
│   │   ├── git-commit.md
│   │   └── naming-conventions.md
│   └── principles/                    # Engineering principles (schemas/principles.schema.json)
│       ├── composition-over-inheritance.md
│       ├── dependency-inversion.md
│       ├── interface-segregation.md
│       ├── kiss.md
│       ├── law-of-demeter-tell-dont-ask.md
│       ├── liskov-substitution.md
│       ├── open-closed.md
│       └── single-responsibility.md
├── .skills/                           # Reusable procedural agent skills
│   └── README.md
├── .templates/                        # Starter templates for new context files
│   └── README.md
├── app/                               # TypeScript library & validation CLI
│   ├── README.md
│   └── src/
├── docs/                              # Architecture notes & guides
│   └── README.md
├── schemas/                           # Draft 2020-12 JSON Schemas
│   ├── README.md
│   ├── agent.schema.json
│   ├── global-rule.schema.json
│   ├── index.schema.json
│   └── principles.schema.json
├── scripts/                           # Automation scripts
│   └── README.md
├── .editorconfig                      # Editor whitespace & newline defaults
├── .gitignore                         # Git ignore rules
├── .prettierignore                    # Prettier ignore rules
├── .prettierrc                        # Prettier formatting config
├── package.json                       # Root pnpm scripts & dependencies
├── tsconfig.json                      # Strict TypeScript compiler config
└── README.md                          # Root index (this file)
```

---

## Schemas & Frontmatter Contracts

All Markdown context documents use YAML frontmatter validated against Draft 2020-12 JSON Schemas in [`schemas/`](schemas/):

| Directory / Files           | Schema                                                               | Key Fields                                                                                                          |
| --------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `.rules/principles/*.md`    | [`schemas/principles.schema.json`](schemas/principles.schema.json)   | `id`, `title`, `type`, `status`, `scope`, `owner`, `authority`, `created`, `lastVerified`, `reviewAfter`, `sources` |
| `.rules/global/*.md`        | [`schemas/global-rule.schema.json`](schemas/global-rule.schema.json) | `name`, `description`, `appliesTo`, `layers`, `alwaysApply`, `tags`                                                 |
| `.agents/*/AGENT.md`        | [`schemas/agent.schema.json`](schemas/agent.schema.json)             | `name`, `title`, `role`, `description`, `aliases`, `skills`, `workflows`, `rules`                                   |
| `README.md`, `**/README.md` | [`schemas/index.schema.json`](schemas/index.schema.json)             | `title`, `type: index`, `tags`                                                                                      |

---

## Getting Started

Requires **Node.js >= 22** and **pnpm**:

```bash
git clone https://github.com/markromolecule/typescript-context-factory.git
cd typescript-context-factory
pnpm install
```

---

## Formatting & Validation

```bash
pnpm typecheck        # Run strict TypeScript type-checking
pnpm build            # Compile app/src -> dist/
pnpm validate         # Validate schemas & report frontmatter status across all docs
pnpm validate:strict  # Fail with exit code 1 on any schema violation
pnpm format           # Format .ts, .md, and .json files with Prettier
pnpm format:check     # Verify Prettier formatting without writing changes
```

---

## Contributing

1. Keep every context document modular and aligned with its schema in [`schemas/`](schemas/).
2. Run `pnpm typecheck`, `pnpm validate`, and `pnpm format:check` before committing.
3. Follow [Conventional Commits](https://www.conventionalcommits.org/) (e.g., `feat:`, `docs:`, `chore:`).
