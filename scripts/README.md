---
title: Scripts Index
type: index
tags: [scripts, automation, typescript]
---

# Scripts (`scripts/`)

Zero-build native TypeScript maintenance and automation scripts executed directly by Node.js (`>= 22.18.0`) and type-checked via `pnpm typecheck` (`tsc --noEmit`). See [`ADR-0003`](../docs/adr/ADR-0003-scripts-automation-and-cli-removal.md) and [`ADR-0007`](../docs/adr/ADR-0007-readme-index-graph-and-completeness-validation.md).

## Entrypoints

| Script                                       | Command                                         | Purpose                                                                                                                                                    |
| -------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`validate.ts`](./validate.ts)               | `pnpm validate` / `pnpm validate:strict`        | Validates Draft 2020-12 JSON Schemas, skill/agent integrity, eval targets, bidirectional cross-refs, and README/guide link & index completeness            |
| [`check-staleness.ts`](./check-staleness.ts) | `pnpm check:staleness`                          | Flags overdue `.principles/*.md` `reviewAfter` dates and `docs/context/` items stuck in `draft`/`grilling` > 14 days                                       |
| [`sync-skills.ts`](./sync-skills.ts)         | `pnpm sync-skills -- --targets ... [--dry-run]` | Exports flat `.skills/` folders with rewritten portable links into AI client discovery directories (works seamlessly when mounted as a host Git submodule) |

## Internal Modules (`scripts/lib/`)

| Layer      | Module                                                                       | Responsibility                                                                                                                      |
| ---------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Loaders    | [`lib/loaders/context-loader.ts`](./lib/loaders/context-loader.ts)           | Orchestrates schema, integrity, index-graph, and bidirectional cross-reference validation                                           |
| Loaders    | [`lib/loaders/document-discovery.ts`](./lib/loaders/document-discovery.ts)   | Discovers principles, rules, agents, skills, evals, and dynamic `README.md` indexes                                                 |
| Parsers    | [`lib/parsers/frontmatter.ts`](./lib/parsers/frontmatter.ts)                 | YAML frontmatter extractor powered by `yaml`                                                                                        |
| Targets    | [`lib/targets.ts`](./lib/targets.ts)                                         | AI client discovery paths (`codex`, `claude`, `cursor`, `antigravity`, `gemini`)                                                    |
| Types      | [`lib/types/validation.ts`](./lib/types/validation.ts)                       | `DocumentKind`, `SchemaFinding`, `DocumentValidationResult`, and `ValidationSummary` interfaces                                     |
| Utils      | [`lib/utils/fs.ts`](./lib/utils/fs.ts)                                       | Filesystem traversal, path existence, POSIX normalization, and ISO date helpers                                                     |
| Utils      | [`lib/utils/markdown-links.ts`](./lib/utils/markdown-links.ts)               | Relative Markdown link extraction (ignoring code blocks) and portable link rewriting                                                |
| Utils      | [`lib/utils/paths.ts`](./lib/utils/paths.ts)                                 | Resolves factory root reliably even when invoked from a host repository submodule                                                   |
| Utils      | [`lib/utils/records.ts`](./lib/utils/records.ts)                             | Type-safe record field helpers for parsed YAML/JSON metadata                                                                        |
| Validators | [`lib/validators/agent-integrity.ts`](./lib/validators/agent-integrity.ts)   | Checks registered agent `prompts/` files and relative links                                                                         |
| Validators | [`lib/validators/cross-references.ts`](./lib/validators/cross-references.ts) | Enforces bidirectional `principle ↔ typescript-rule` and `agent ↔ skill` links                                                      |
| Validators | [`lib/validators/index-integrity.ts`](./lib/validators/index-integrity.ts)   | Enforces relative link health across all `README.md`s & `docs/guide/*.md`, category-hub completeness, and `CONTEXT-MAP.md` coverage |
| Validators | [`lib/validators/schema-validator.ts`](./lib/validators/schema-validator.ts) | Ajv Draft 2020-12 schema registry compiler                                                                                          |
| Validators | [`lib/validators/skill-integrity.ts`](./lib/validators/skill-integrity.ts)   | Enforces 120-line `SKILL.md` cap, `compatibility` paths, `references/`, and `agents/openai.yaml`                                    |

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **JSON Schemas:** [`schemas/`](../schemas/README.md)
- **CI & Daily Cron:** [`.github/`](../.github/README.md) (`ci.yml`, `daily-maintenance.yml`)
- **Submodule & Maintenance Guides:** [`docs/guide/HOME.md`](../docs/guide/HOME.md)
