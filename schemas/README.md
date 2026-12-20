---
title: JSON Schemas
type: index
tags: [schemas, json-schema, context-engineering]
---

# Schemas (`schemas/`)

Draft 2020-12 JSON Schemas used by [`scripts/validate.ts`](../scripts/validate.ts) (via Ajv) to enforce strict frontmatter and fixture contracts across every context document in the repository.

## Schema Registry

<!-- factory-index:start -->

| Entry                                                        | Summary                                     |
| ------------------------------------------------------------ | ------------------------------------------- |
| [`agent.schema.json`](agent.schema.json)                     | Context Factory agent frontmatter           |
| [`eval.schema.json`](eval.schema.json)                       | Context Factory evaluation suite            |
| [`global-rule.schema.json`](global-rule.schema.json)         | Context Factory global rule frontmatter     |
| [`index.schema.json`](index.schema.json)                     | Context Factory index document frontmatter  |
| [`principles.schema.json`](principles.schema.json)           | Context Factory knowledge frontmatter       |
| [`skill.schema.json`](skill.schema.json)                     | Context Factory skill frontmatter           |
| [`typescript-rule.schema.json`](typescript-rule.schema.json) | Context Factory TypeScript rule frontmatter |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Validator Engine:** [`schema-validator.ts`](../scripts/lib/validators/schema-validator.ts) and [`context-loader.ts`](../scripts/lib/loaders/context-loader.ts)
- **CI Enforcement:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs `pnpm validate:strict` on every push and pull request.
