---
title: Scripts Index
type: index
tags: [scripts, automation, typescript]
---

# Scripts (`scripts/`)

Zero-build native TypeScript maintenance and automation scripts executed directly by Node (`>= 22.18.0`) and type-checked via `pnpm typecheck` (`tsc --noEmit`).

## Entrypoints

| Script                                       | Command                                        | Purpose                                                                                              |
| -------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [`validate.ts`](./validate.ts)               | `pnpm validate` / `pnpm validate:strict`       | Validates Draft 2020-12 JSON Schemas, skill/agent integrity, eval targets, and bidirectional links.  |
| [`check-staleness.ts`](./check-staleness.ts) | `pnpm check:staleness`                         | Flags overdue `.principles/*.md` `reviewAfter` dates and `docs/context/` items stuck in draft > 14d. |
| [`sync-skills.ts`](./sync-skills.ts)         | `pnpm sync-skills [--targets ...] [--dry-run]` | Exports flat `.skills/` folders with rewritten portable links into AI client discovery directories.  |

## Internal Modules (`scripts/lib/`)

```text
scripts/lib/
├── loaders/
│   ├── context-loader.ts      # Orchestrates schema, integrity, and graph cross-reference validation
│   └── document-discovery.ts  # Discovers principles, rules, agents, skills, evals, and index READMEs
├── parsers/
│   └── frontmatter.ts         # YAML frontmatter extractor powered by `yaml`
├── types/
│   └── validation.ts          # DocumentKind, SchemaFinding, ValidationSummary interfaces
├── utils/
│   ├── fs.ts                  # Filesystem traversal and ISO date helpers
│   ├── markdown-links.ts      # Relative Markdown link extraction and portable link rewriting
│   ├── paths.ts               # Resolves factory root reliably even when run from a host submodule
│   └── records.ts             # Type-safe record field helpers
├── validators/
│   ├── agent-integrity.ts     # Checks registered agent prompts/ files and relative links
│   ├── cross-references.ts    # Enforces bidirectional principle<->rule and agent<->skill links
│   ├── schema-validator.ts    # Ajv Draft 2020-12 schema registry compiler
│   └── skill-integrity.ts     # Enforces 120-line SKILL.md cap, compatibility paths, references & openai.yaml
└── targets.ts                 # AI client discovery paths (codex, claude, cursor, antigravity, gemini)
```
