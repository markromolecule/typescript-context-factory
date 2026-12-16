---
title: JSON Schemas
type: index
tags: [schemas, json-schema, context-engineering]
---

# Schemas

Draft 2020-12 JSON Schemas used by the TypeScript Context Factory to validate Markdown YAML frontmatter across the repository.

| Schema                                                         | Validates                                     | Target Files                |
| -------------------------------------------------------------- | --------------------------------------------- | --------------------------- |
| [`principles.schema.json`](./principles.schema.json)           | Knowledge & engineering principle frontmatter | `.rules/principles/*.md`    |
| [`global-rule.schema.json`](./global-rule.schema.json)         | Global behavioral rule frontmatter            | `.rules/global/*.md`        |
| [`typescript-rule.schema.json`](./typescript-rule.schema.json) | TypeScript engineering rule frontmatter       | `.rules/typescript/**/*.md` |
| [`agent.schema.json`](./agent.schema.json)                     | Agent definition frontmatter                  | `.agents/*/AGENT.md`        |
| [`index.schema.json`](./index.schema.json)                     | Directory index README frontmatter            | `README.md`, `**/README.md` |

Run `pnpm validate` (or `pnpm validate:strict`) from the repository root to validate all documents against these schemas using Ajv.
