---
title: TypeScript Context Factory
type: index
tags: [context-engineering, typescript, submodule, index]
---

# TypeScript Context Factory

A version-controlled, schema-validated **context engineering factory** that equips TypeScript repositories and AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI) with shared engineering principles, domain rules, specialized agents, executable skills, templates, and automated drift guards.

**Designed to be mounted as a Git submodule at the top of your application repository (`.context-factory/`).**

---

## Quickstart: Add as a Git Submodule (60 Seconds)

From the **root of your TypeScript project** (requires Git, Node.js `>= 22.18.0`, and `pnpm`):

```bash
# 1. Add typescript-context-factory as a top-level Git submodule
git submodule add https://github.com/markromolecule/typescript-context-factory.git .context-factory
git submodule update --init --recursive

# 2. Install submodule dependencies (zero build step)
pnpm --dir .context-factory install --frozen-lockfile

# 3. Export skills into your AI client folders (codex, claude, cursor, antigravity, gemini, or all)
node .context-factory/scripts/sync-skills.ts --targets codex,claude

# 4. Commit the submodule pointer in your host repository
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

> **Start building:** Invoke `/context` in your AI client to run the guided workflow. Custom top-level submodule folder names work too — [`scripts/lib/utils/paths.ts`](scripts/lib/utils/paths.ts) resolves the factory root automatically.
>
> **Full walkthrough:** See the [**Usage Hub (`docs/guide/HOME.md`)**](docs/guide/HOME.md) and [**Submodule Setup Guide**](docs/guide/submodule-setup.md) (including teammate cloning, host `AGENTS.md`/`CLAUDE.md` pointers, updates, and troubleshooting).

---

## Developer Guides

| Guide                                                                            | What It Covers                                                                                           |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [**Usage Hub (`HOME.md`)**](docs/guide/HOME.md)                                  | Fast orientation and links to every guide                                                                |
| [**Submodule Setup**](docs/guide/submodule-setup.md)                             | Installing `.context-factory/`, syncing skills, wiring `package.json`, pulling updates & troubleshooting |
| [**Feature Workflow**](docs/guide/workflow-guide.md)                             | Using the 5 agents & 10 skills from `/context` through `/ship`                                           |
| [**Architecture & Relationships**](docs/guide/architecture-and-relationships.md) | Visual map of how every directory, link, and validator connects                                          |
| [**Maintenance & Contributing**](docs/guide/maintenance.md)                      | Extending rules/skills/agents, local validation scripts, CI & daily cron checks                          |

---

## End-to-End Feature Workflow

```text
Pre-Plan (Interactive ⏸):  /context ──► /grill-with-docs ⏸ ──► /adr ⏸ ──► /context (ready ⏸) ──► /plan ⏸
Post-Plan (Autonomous):    /execute (Phase 01 → N) ──► /test ──► /review ──► /ship (docs + commit + push + PR)
```

Interactive pre-plan checkpoints align scope and architecture decisions upfront; approving `TASK.md` launches continuous autonomous delivery on an isolated task branch. Read the full details in [`docs/guide/workflow-guide.md`](docs/guide/workflow-guide.md).

---

## How Everything Connects (Repository Map)

Every top-level directory owns one responsibility, has its own schema-validated `README.md`, and is cross-checked by [`scripts/validate.ts`](scripts/validate.ts):

```text
principles/ ◄──bi-link──► rules/ (global + TS domains) ──► agents/ ◄──bi-link──► skills/ ──► templates/ ──► docs/
      ▲                          ▲                              ▲                       ▲                          ▲
      └──────────────────────────┴──────── schemas/ + scripts/ + evals/ + .github/ ────┴──────────────────────────┘
```

| Directory                             | Index                                    | Responsibility                                                                                                                                       | Key Connections                                                                          |
| ------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [`principles/`](principles/README.md) | [Principles Index](principles/README.md) | 8 canonical architecture principles (SOLID, KISS, LoD, Composition)                                                                                  | Bidirectional with `rules/typescript/`; freshness tracked by `check-staleness.ts`        |
| [`rules/`](rules/README.md)           | [Rules Index](rules/README.md)           | Global rules + 5 TypeScript domains (`api`, `common`, `database`, `hooks`, `ui`)                                                                     | Bidirectional with `principles/`; enforced by `agents/` & `skills/`                      |
| [`agents/`](agents/README.md)         | [Agents Index](agents/README.md)         | 5 role-specific agents (`architect`, `pm`, `ui-ux`, `db`, `devops`)                                                                                  | Bidirectional with `skills/`; validated by `agent-integrity.ts`                          |
| [`skills/`](skills/README.md)         | [Skills Index](skills/README.md)         | 10 token-efficient skills (`productivity/` & `engineering/`, ≤ 120 lines each)                                                                       | Bidirectional with `agents/`; exported to host AI clients via `sync-skills.ts`           |
| [`templates/`](templates/README.md)   | [Templates Index](templates/README.md)   | 8 lean starter templates (`CONTEXT`, `ADR`, `TASK`, `PHASE`, `DESIGN`, `FEATURE-DOC`)                                                                | Referenced by `skills/` `compatibility`; scaffolds host `docs/` & `DESIGN.md`            |
| [`docs/`](docs/README.md)             | [Docs Index](docs/README.md)             | Developer [`guide/`](docs/guide/README.md), [`adr/`](docs/adr/README.md), [`context/`](docs/context/README.md), and [`tasks/`](docs/tasks/README.md) | Live registry in `CONTEXT-MAP.md`; links & completeness verified by `index-integrity.ts` |
| [`evals/`](evals/README.md)           | [Evals Index](evals/README.md)           | Evaluation suites verifying pre-plan gates & autonomous delivery                                                                                     | Targets verified against `skills/`, `agents/`, and `rules/`                              |
| [`schemas/`](schemas/README.md)       | [Schemas Index](schemas/README.md)       | 7 Draft 2020-12 JSON Schemas for YAML frontmatter & eval fixtures                                                                                    | Compiled by `schema-validator.ts` (Ajv) on every `pnpm validate`                         |
| [`scripts/`](scripts/README.md)       | [Scripts Index](scripts/README.md)       | Zero-build Node/TS scripts (`validate.ts`, `resolve-context.ts`, `check-gates.ts`, `check-staleness.ts`, `sync-skills.ts`)                           | Powers deterministic routing, gates, host sync, and GitHub Actions                       |
| [`.github/`](.github/README.md)       | [GitHub CI Index](.github/README.md)     | CI gate, Conventional Commit PR checks, daily staleness cron, security & releases                                                                    | Runs `scripts/` automatically on push, PR, and daily schedule                            |

---

## Schemas & Frontmatter Contracts

All context documents are validated against Draft 2020-12 JSON Schemas in [`schemas/`](schemas/README.md):

| Target Files                | Schema                                                                       | Key Fields                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `principles/*.md`           | [`schemas/principles.schema.json`](schemas/principles.schema.json)           | `id`, `title`, `type`, `status`, `scope`, `owner`, `authority`, `created`, `lastVerified`, `reviewAfter`, `appliesTo` |
| `rules/global/*.md`         | [`schemas/global-rule.schema.json`](schemas/global-rule.schema.json)         | `name`, `description`, `scope`, `appliesTo`, `layers`, `alwaysApply`, `tags`                                          |
| `rules/typescript/**/*.md`  | [`schemas/typescript-rule.schema.json`](schemas/typescript-rule.schema.json) | `name`, `description`, `scope`, `appliesTo`, `layers`, `principles`, `alwaysApply`                                    |
| `agents/*/AGENT.md`         | [`schemas/agent.schema.json`](schemas/agent.schema.json)                     | `name`, `title`, `role`, `description`, `aliases`, `skills`, `consultedSkills`, `workflows`, `rules`                  |
| `skills/**/SKILL.md`        | [`schemas/skill.schema.json`](schemas/skill.schema.json)                     | `name`, `description`, `compatibility`, `disable-model-invocation`, `tags`                                            |
| `evals/**/*.json`           | [`schemas/eval.schema.json`](schemas/eval.schema.json)                       | `id`, `title`, `description`, `targetSkills`, `targetAgents`, `targetRules`, `scenarios`                              |
| `README.md`, `**/README.md` | [`schemas/index.schema.json`](schemas/index.schema.json)                     | `title`, `type: index`, `tags`                                                                                        |

---

## Contributing & Local Maintenance

When working directly inside `typescript-context-factory`:

```bash
pnpm install              # Install runtime & dev dependencies
pnpm typecheck            # Strict TypeScript check on scripts/ (zero build step)
pnpm test                 # Run zero-dependency node:test unit tests for scripts/
pnpm validate:strict      # Enforce schemas, integrity, body parity, rule coverage & README links
pnpm resolve:context      # Resolve minimal rules, principles & specialists for touched files
pnpm check:gates          # Run mechanical pre-plan / pre-execute / pre-ship workflow gates
pnpm check:staleness      # Flag expired principle reviewAfter dates & stalled contexts
pnpm sync-skills          # Export flat skills with portable links & optional --clean pruning
pnpm format               # Format .ts, .md, and .json with Prettier
pnpm format:check         # Verify Prettier formatting without writing changes
```

Follow [`AGENTS.md`](AGENTS.md) (imported by [`CLAUDE.md`](CLAUDE.md)) for the 3-tier intent-gating and `/context` workflow, [`rules/global/git-commit.md`](rules/global/git-commit.md) for Conventional Commits and PR titles, and [`docs/guide/maintenance.md`](docs/guide/maintenance.md) for the full contributor checklist.

<!-- factory-index:start -->

### Generated coverage links

- [`.github`](.github)
- [`agents`](agents)
- [`docs`](docs)
- [`docs/guide/HOME.md`](docs/guide/HOME.md)
- [`evals`](evals)
- [`principles`](principles)
- [`rules`](rules)
- [`schemas`](schemas)
- [`scripts`](scripts)
- [`skills`](skills)
- [`templates`](templates)

<!-- factory-index:end -->
