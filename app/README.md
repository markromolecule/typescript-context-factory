---
title: TypeScript Context Factory App
type: index
tags: [typescript, app, tooling]
---

# App (`app/src/`)

TypeScript library and validation CLI for loading, typing, and validating this context factory's Markdown rules, principles, agents, and JSON schemas.

## Module Layout

```text
app/src/
├── cli/
│   └── validate.ts            # CLI entrypoint (`pnpm validate` / `pnpm validate:strict`)
├── loaders/
│   └── context-loader.ts      # Discovers principles, global rules, agents, indexes, and schemas
├── parsers/
│   └── frontmatter.ts         # YAML frontmatter extractor powered by `yaml`
├── types/
│   ├── agent.ts               # AgentFrontmatter & AgentDocument interfaces
│   ├── index-doc.ts           # IndexFrontmatter & IndexDocument interfaces
│   ├── principle.ts           # PrincipleFrontmatter & PrincipleDocument interfaces
│   ├── rule.ts                # GlobalRuleFrontmatter & GlobalRuleDocument interfaces
│   ├── validation.ts          # ValidationFinding & ValidationReport interfaces
│   └── index.ts               # Barrel export of all types
├── validators/
│   └── schema-validator.ts    # Ajv Draft 2020-12 validator backed directly by schemas/*.schema.json
└── index.ts                   # Public package exports
```
