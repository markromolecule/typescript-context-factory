---
title: TypeScript Context Factory
type: index
tags: [context-engineering, typescript, submodule, index]
---

# TypeScript Context Factory

A version-controlled, schema-validated **context engineering factory** that equips TypeScript repositories and AI coding agents (Claude Code, Codex, Cursor, Antigravity, Gemini CLI) with shared engineering principles, opinionated full-stack TypeScript rules, specialized agents, executable skills, templates, and automated drift guards.

**Designed to be mounted as a Git submodule at the top of your application repository (`.context-factory/`).**

---

## Quickstart: Add as a Git Submodule (60 Seconds)

From the **root of your TypeScript project** (requires Git, Node.js `>= 22.18.0`, and `pnpm`):

```bash
# 1. Add typescript-context-factory as a top-level Git submodule
git submodule add https://github.com/markromolecule/typescript-context-harness.git .context-factory
git submodule update --init --recursive

# 2. Install submodule dependencies (zero build step)
pnpm --dir .context-factory install --frozen-lockfile

# 3. Bootstrap skills + lean AGENTS.md / CLAUDE.md pointers (or use sync-skills.ts for skills only)
node .context-factory/scripts/bootstrap-host.ts --targets codex,claude

# 4. Commit the submodule pointer in your host repository
git add .gitmodules .context-factory
git commit -m "chore: add typescript-context-factory submodule"
```

> **Start building:** Invoke `/context` in your AI client to run the guided workflow. See the [**Developer Guides Hub**](docs/guide/README.md), [**Submodule Setup Guide**](docs/guide/submodule-setup.md), and [**Changelog**](CHANGELOG.md) for teammate cloning, host `AGENTS.md`/`CLAUDE.md` wiring, updates, and release history.

---

## End-to-End Feature Workflow

```text
Pre-Plan (Interactive ⏸):  /context ──► /grill-with-docs ⏸ ──► /adr ⏸ ──► /context (ready ⏸) ──► /plan ⏸
Post-Plan (Per-Phase):     /execute (Phase 01..N: verify + atomic commit each) ──► /test ──► /review ──► Pre-PR Review Gate (⏸ default) ──► /ship (pr-agent: CHANGELOG [Unreleased] + grouped PR + CI/review loop → Merge-Ready)
Opt-In Release (Gated ⏸):  /ship release vX.Y.Z (promote CHANGELOG → sync version → annotated Git tag → ⏸ confirm before tag push)
```

Interactive pre-plan checkpoints align scope and architecture decisions upfront; approving `TASK.md` runs Phases `01 → N` with **one hook-passing Conventional Commit per phase**, chains `/test` and `/review`, and pauses at the **Pre-PR Review Gate** so you can review each phase commit locally before `/ship` groups them into one PR (or opt into full auto-ship). Every shipped PR records user-facing changes under `## [Unreleased]` in [`CHANGELOG.md`](CHANGELOG.md) without prematurely firing release pipelines; Git release tags (`vX.Y.Z`) are cut only via explicit opt-in. Read the full details in [`docs/guide/workflow-guide.md`](docs/guide/workflow-guide.md).

---

## Repository Map

Every top-level directory owns one responsibility, has its own schema-validated `README.md`, and is cross-checked by [`scripts/validate.ts`](scripts/validate.ts):

```text
principles/ ◄──bi-link──► rules/ (global + TS domains) ──► agents/ ◄──bi-link──► skills/ ──► templates/ ──► docs/
      ▲                          ▲                              ▲                       ▲                          ▲
      └──────────────────────────┴──────── schemas/ + scripts/ + evals/ + .github/ ────┴──────────────────────────┘
```

<!-- factory-index:start -->

| Entry                                            | Summary                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`.github/AUTOMATION.md`](.github/AUTOMATION.md) | Automated CI/CD, PR hygiene, dependency updates, security scanning, and scheduled maintenance workflows that keep the TypeScript Context Factory validated and healthy.                                                                                                                          |
| [`agents`](agents)                               | Role-specific, single-source agent definitions (`agents/<agent-name>/AGENT.md`), validated by `schemas/agent.schema.json` and `agent-integrity.ts` (`ADR-0012`).                                                                                                                                 |
| [`docs`](docs)                                   | Guides, architecture decisions, feature discovery briefs, and phased execution plans for the TypeScript Context Factory.                                                                                                                                                                         |
| [`docs/guide`](docs/guide)                       | Step-by-step onboarding and operational guides for mounting `typescript-context-factory` as a top-level Git submodule in your TypeScript repository, syncing skills to your AI tools, and running the full delivery workflow.                                                                    |
| [`evals`](evals)                                 | Evaluation suites, fixtures, and rubrics verifying that rules, principles, skills, and agents reliably uphold pre-plan gates and post-plan autonomous delivery standards.                                                                                                                        |
| [`principles`](principles)                       | Canonical software architecture and clean-code principles that anchor every TypeScript rule, code review, and refactor in this factory. Each principle tracks freshness (`created`, `lastVerified`, `reviewAfter`) and is bidirectionally synced with `rules/typescript/` via `sync-indexes.ts`. |
| [`rules`](rules)                                 | Modular Markdown rules that translate canonical engineering principles into concrete, scope-targeted TypeScript and delivery standards for AI coding agents and engineers.                                                                                                                       |
| [`schemas`](schemas)                             | Draft 2020-12 JSON Schemas used by `scripts/validate.ts` (via Ajv) to enforce strict frontmatter and fixture contracts across every context document in the repository.                                                                                                                          |
| [`scripts`](scripts)                             | Zero-build native TypeScript maintenance, routing, sync, and gate scripts executed directly by Node.js (`>= 22.18.0`), type-checked via `pnpm typecheck`, and unit-tested via `pnpm test` (`node --test`). See `ADR-0003`, `ADR-0008`, and `ADR-0012`.                                           |
| [`skills`](skills)                               | Canonical, token-efficient agent skills (each `SKILL.md` ≤ 120 lines) exported as flat skill folders with rewritten portable links into AI clients via `scripts/sync-skills.ts`.                                                                                                                 |
| [`templates`](templates)                         | Starter Markdown templates for context briefs, ADRs, phased task plans, design systems, Pull Requests, changelogs, and pre-ship feature/API documentation. Every template enforces strict token budgets so agents read pointers instead of prose walls.                                          |

<!-- factory-index:end -->

---

## Contributing & Local Maintenance

When working directly inside `typescript-context-factory`:

```bash
pnpm install              # Install runtime & dev dependencies
pnpm typecheck            # Strict TypeScript check on scripts/ (zero build step)
pnpm test                 # Run zero-dependency node:test unit tests for scripts/
pnpm validate:strict      # Enforce schemas, integrity, body parity, rule coverage & README links
pnpm sync:indexes         # Auto-sync rule↔principle cross-references & single-source README indexes
pnpm resolve:context      # Resolve minimal rules, principles & specialists for touched files
pnpm check:gates          # Run mechanical pre-plan / pre-execute / pre-ship workflow gates
pnpm check:staleness      # Flag expired principle reviewAfter dates & stalled contexts
pnpm sync-skills          # Export flat skills with portable links & optional --clean pruning
pnpm format               # Format .ts, .md, and .json with Prettier
pnpm format:check         # Verify Prettier formatting without writing changes
```

Follow [`AGENTS.md`](AGENTS.md) (imported by [`CLAUDE.md`](CLAUDE.md)) for the 3-tier intent-gating and `/context` workflow, [`rules/global/git-commit.md`](rules/global/git-commit.md) for Conventional Commits and PR titles, and [`docs/guide/maintenance.md`](docs/guide/maintenance.md) for the contributor checklist.
