---
title: Scripts Index
type: index
tags: [scripts, automation, typescript]
---

# Scripts (`scripts/`)

Zero-build native TypeScript maintenance, routing, and gate scripts executed directly by Node.js (`>= 22.18.0`), type-checked via `pnpm typecheck`, and unit-tested via `pnpm test` (`node --test`). See [`ADR-0003`](../docs/adr/ADR-0003-scripts-automation-and-cli-removal.md), [`ADR-0007`](../docs/adr/ADR-0007-readme-index-graph-and-completeness-validation.md), and [`ADR-0008`](../docs/adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md).

## Entrypoints

| Script                                                 | Command                                                                      | Purpose                                                                                                                                                                           |
| ------------------------------------------------------ | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`validate.ts`](./validate.ts)                         | `pnpm validate` / `pnpm validate:strict`                                     | Validates Draft 2020-12 JSON Schemas, skill/agent integrity, rule/principle body parity, 100% agent rule coverage, split `consultedSkills`, and index links                       |
| [`resolve-context.ts`](./resolve-context.ts)           | `pnpm resolve:context -- --files <csv>` / `--layers <csv>` / `--diff <base>` | Deterministically prints minimal matching `rules/` (with 1-line descriptions), governing `principles/`, and lazy specialist `agents/` (`RULES:` / `PRINCIPLES:` / `SPECIALISTS:`) |
| [`check-gates.ts`](./check-gates.ts)                   | `pnpm check:gates -- --gate <pre-plan\|pre-execute\|pre-ship>`               | Mechanically verifies hard workflow invariants (ready/grilled context, branch isolation, Conventional Commits, secrets hygiene) & warns on line budgets                           |
| [`check-staleness.ts`](./check-staleness.ts)           | `pnpm check:staleness`                                                       | Flags overdue `principles/*.md` `reviewAfter` dates and `docs/context/` items stuck in `draft`/`grilling` > 14 days                                                               |
| [`sync-skills.ts`](./sync-skills.ts)                   | `pnpm sync-skills -- --targets ... [--clean] [--dry-run]`                    | Exports flat `skills/` folders with portable relative links (submodule) or absolute links (`--global`) and manifest-scoped `--clean` pruning                                      |
| [`package-release.ts`](./package-release.ts)           | `pnpm package:release`                                                       | Builds the archive and SHA-256 checksum from `scripts/lib/config/layout.ts`                                                                                                       |
| [`sync-indexes.ts`](./sync-indexes.ts)                 | `pnpm sync:indexes`                                                          | Updates generated link lists inside explicit README markers while preserving surrounding prose                                                                                    |
| [`new.ts`](./new.ts)                                   | `pnpm new <kind> <name>`                                                     | Scaffolds a skill, global or TypeScript rule, agent, principle, or ADR without overwriting existing paths, then syncs indexes                                                     |
| [`hooks-install.ts`](./hooks-install.ts)               | `pnpm hooks:install`                                                         | Explicitly configures this checkout to use `.githooks/`; dependency installation never changes Git hooks                                                                          |
| [`check-staged.ts`](./check-staged.ts)                 | Called by `.githooks/pre-commit`                                             | Rejects staged secret-like filenames, checks formatting, and conditionally runs strict validation                                                                                 |
| [`check-commit-message.ts`](./check-commit-message.ts) | Called by `.githooks/commit-msg`                                             | Enforces Conventional Commit subjects                                                                                                                                             |

## Internal Modules (`scripts/lib/`)

| Layer      | Module                                                                       | Responsibility                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gates      | [`lib/gates/workflow-gates.ts`](./lib/gates/workflow-gates.ts)               | Pre-plan, pre-execute, and pre-ship invariant checks, Conventional Commit subject validator, secret-file guard, and soft line-budget warnings                        |
| Config     | [`lib/config/layout.ts`](./lib/config/layout.ts)                             | Typed authored roots, generated client skill targets, and release archive inputs                                                                                     |
| Loaders    | [`lib/loaders/context-loader.ts`](./lib/loaders/context-loader.ts)           | Orchestrates schema, integrity, body-link, index-graph, rule-coverage, and bidirectional cross-reference validation                                                  |
| Loaders    | [`lib/loaders/document-discovery.ts`](./lib/loaders/document-discovery.ts)   | Discovers principles, rules, agents, skills, evals, and dynamic `README.md` indexes                                                                                  |
| Parsers    | [`lib/parsers/frontmatter.ts`](./lib/parsers/frontmatter.ts)                 | YAML frontmatter extractor powered by `yaml`                                                                                                                         |
| Routing    | [`lib/routing/context-resolver.ts`](./lib/routing/context-resolver.ts)       | On-demand glob, `--layers` (domain + frontmatter), & `alwaysApply` rule matcher with 1-line descriptions, principle collector, and specialist agent router           |
| Routing    | [`lib/routing/glob.ts`](./lib/routing/glob.ts)                               | Zero-dependency POSIX glob matcher (`*`, `**`, `?`, `{a,b}`) for rule `appliesTo` patterns                                                                           |
| Targets    | [`lib/targets.ts`](./lib/targets.ts)                                         | AI client discovery paths (`codex`, `claude`, `cursor`, `antigravity`, `gemini`)                                                                                     |
| Types      | [`lib/types/validation.ts`](./lib/types/validation.ts)                       | `DocumentKind`, `SchemaFinding`, `DocumentValidationResult`, and `ValidationSummary` interfaces                                                                      |
| Utils      | [`lib/utils/fs.ts`](./lib/utils/fs.ts)                                       | Filesystem traversal, path existence, POSIX normalization, and ISO date helpers                                                                                      |
| Utils      | [`lib/utils/markdown-links.ts`](./lib/utils/markdown-links.ts)               | Relative Markdown link extraction, fenced-code-safe link & `<factory>/` rewriting (relative project vs. global), and frontmatter `compatibility` path rewriting      |
| Utils      | [`lib/utils/paths.ts`](./lib/utils/paths.ts)                                 | Resolves factory root reliably even when invoked from a host repository submodule                                                                                    |
| Utils      | [`lib/utils/records.ts`](./lib/utils/records.ts)                             | Type-safe string, string-list, and boolean field helpers for parsed YAML/JSON metadata                                                                               |
| Validators | [`lib/validators/agent-integrity.ts`](./lib/validators/agent-integrity.ts)   | Checks registered agent `prompts/` files, frontmatter `rules:` existence, and relative links                                                                         |
| Validators | [`lib/validators/cross-references.ts`](./lib/validators/cross-references.ts) | Enforces bidirectional `principle ↔ typescript-rule`, frontmatter ↔ body parity, `agent ↔ skill`/`consultedSkills`, and 100% agent rule coverage                     |
| Validators | [`lib/validators/index-integrity.ts`](./lib/validators/index-integrity.ts)   | Enforces relative link health across all `README.md`s, `docs/guide/*.md`, and root `AGENTS.md`/`CLAUDE.md`, category-hub completeness, and `CONTEXT-MAP.md` coverage |
| Validators | [`lib/validators/schema-validator.ts`](./lib/validators/schema-validator.ts) | Ajv Draft 2020-12 schema registry compiler                                                                                                                           |
| Validators | [`lib/validators/skill-integrity.ts`](./lib/validators/skill-integrity.ts)   | Enforces 120-line `SKILL.md` cap, `compatibility` paths, `references/`, and `agents/openai.yaml`                                                                     |

## Unit Tests (`scripts/tests/`)

| Test Suite                                                           | Covers                                                                                                                              |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| [`tests/context-resolver.test.ts`](./tests/context-resolver.test.ts) | Glob matching (including Turborepo `apps/*`/`packages/*`), `--layers`, compact descriptions, specialist routing, and host prefixing |
| [`tests/cross-references.test.ts`](./tests/cross-references.test.ts) | Split `skills`/`consultedSkills` validation, overlap rejection, orphan-rule checks, and body-link parity                            |
| [`tests/index-integrity.test.ts`](./tests/index-integrity.test.ts)   | Relative Markdown link validation for root `AGENTS.md` and `CLAUDE.md` (valid, broken, and absent files)                            |
| [`tests/markdown-links.test.ts`](./tests/markdown-links.test.ts)     | Project/in-repo/global link & `<factory>/` rewriting, fenced code block preservation, `compatibility`, and `--clean` sync           |
| [`tests/workflow-gates.test.ts`](./tests/workflow-gates.test.ts)     | `pre-plan`/`pre-execute`/`pre-ship` hard invariants, soft warnings vs. `--strict`, commits, and secrets                             |

<!-- factory-index:start -->

### Generated coverage links

- [`check-commit-message.ts`](check-commit-message.ts)
- [`check-gates.ts`](check-gates.ts)
- [`check-staged.ts`](check-staged.ts)
- [`check-staleness.ts`](check-staleness.ts)
- [`hooks-install.ts`](hooks-install.ts)
- [`lib/config/layout.ts`](lib/config/layout.ts)
- [`lib/gates/workflow-gates.ts`](lib/gates/workflow-gates.ts)
- [`lib/loaders/context-loader.ts`](lib/loaders/context-loader.ts)
- [`lib/loaders/document-discovery.ts`](lib/loaders/document-discovery.ts)
- [`lib/loaders/index-targets.ts`](lib/loaders/index-targets.ts)
- [`lib/parsers/frontmatter.ts`](lib/parsers/frontmatter.ts)
- [`lib/routing/context-resolver.ts`](lib/routing/context-resolver.ts)
- [`lib/routing/glob.ts`](lib/routing/glob.ts)
- [`lib/scaffolding.ts`](lib/scaffolding.ts)
- [`lib/staged-checks.ts`](lib/staged-checks.ts)
- [`lib/targets.ts`](lib/targets.ts)
- [`lib/types/validation.ts`](lib/types/validation.ts)
- [`lib/utils/fs.ts`](lib/utils/fs.ts)
- [`lib/utils/markdown-links.ts`](lib/utils/markdown-links.ts)
- [`lib/utils/marked-index.ts`](lib/utils/marked-index.ts)
- [`lib/utils/paths.ts`](lib/utils/paths.ts)
- [`lib/utils/records.ts`](lib/utils/records.ts)
- [`lib/validators/agent-integrity.ts`](lib/validators/agent-integrity.ts)
- [`lib/validators/cross-references.ts`](lib/validators/cross-references.ts)
- [`lib/validators/index-integrity.ts`](lib/validators/index-integrity.ts)
- [`lib/validators/schema-validator.ts`](lib/validators/schema-validator.ts)
- [`lib/validators/skill-integrity.ts`](lib/validators/skill-integrity.ts)
- [`new.ts`](new.ts)
- [`package-release.ts`](package-release.ts)
- [`resolve-context.ts`](resolve-context.ts)
- [`sync-indexes.ts`](sync-indexes.ts)
- [`sync-skills.ts`](sync-skills.ts)
- [`tests/context-resolver.test.ts`](tests/context-resolver.test.ts)
- [`tests/cross-references.test.ts`](tests/cross-references.test.ts)
- [`tests/index-integrity.test.ts`](tests/index-integrity.test.ts)
- [`tests/markdown-links.test.ts`](tests/markdown-links.test.ts)
- [`tests/marked-index.test.ts`](tests/marked-index.test.ts)
- [`tests/scaffolding.test.ts`](tests/scaffolding.test.ts)
- [`tests/workflow-gates.test.ts`](tests/workflow-gates.test.ts)
- [`validate.ts`](validate.ts)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **JSON Schemas:** [`schemas/`](../schemas/README.md)
- **CI & Daily Cron:** [`.github/`](../.github/README.md) (`ci.yml`, `daily-maintenance.yml`)
- **Submodule & Maintenance Guides:** [`docs/guide/HOME.md`](../docs/guide/HOME.md)
