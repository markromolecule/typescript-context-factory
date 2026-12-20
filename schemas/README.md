---
title: JSON Schemas
type: index
tags: [schemas, json-schema, context-engineering]
---

# Schemas (`schemas/`)

Draft 2020-12 JSON Schemas used by [`scripts/validate.ts`](../scripts/validate.ts) (via Ajv) to enforce strict frontmatter and fixture contracts across every context document in the repository.

## Schema Registry

| Schema                                                         | Validates                                     | Target Files                | Target Directory Index                                        |
| -------------------------------------------------------------- | --------------------------------------------- | --------------------------- | ------------------------------------------------------------- |
| [`principles.schema.json`](./principles.schema.json)           | Knowledge & engineering principle frontmatter | `principles/*.md`           | [`principles/README.md`](../principles/README.md)             |
| [`global-rule.schema.json`](./global-rule.schema.json)         | Global behavioral rule frontmatter            | `rules/global/*.md`         | [`rules/global/README.md`](../rules/global/README.md)         |
| [`typescript-rule.schema.json`](./typescript-rule.schema.json) | TypeScript engineering rule frontmatter       | `rules/typescript/**/*.md`  | [`rules/typescript/README.md`](../rules/typescript/README.md) |
| [`agent.schema.json`](./agent.schema.json)                     | Agent definition frontmatter                  | `agents/*/AGENT.md`         | [`agents/README.md`](../agents/README.md)                     |
| [`skill.schema.json`](./skill.schema.json)                     | Skill workflow frontmatter                    | `skills/**/SKILL.md`        | [`skills/README.md`](../skills/README.md)                     |
| [`eval.schema.json`](./eval.schema.json)                       | Evaluation suite JSON fixtures                | `evals/**/*.json`           | [`evals/README.md`](../evals/README.md)                       |
| [`index.schema.json`](./index.schema.json)                     | Directory index README frontmatter            | `README.md`, `**/README.md` | [Root `README.md`](../README.md)                              |

<!-- factory-index:start -->

### Generated coverage links

- [`agent.schema.json`](agent.schema.json)
- [`eval.schema.json`](eval.schema.json)
- [`global-rule.schema.json`](global-rule.schema.json)
- [`index.schema.json`](index.schema.json)
- [`principles.schema.json`](principles.schema.json)
- [`skill.schema.json`](skill.schema.json)
- [`typescript-rule.schema.json`](typescript-rule.schema.json)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Validator Engine:** [`schema-validator.ts`](../scripts/lib/validators/schema-validator.ts) and [`context-loader.ts`](../scripts/lib/loaders/context-loader.ts)
- **CI Enforcement:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs `pnpm validate:strict` on every push and pull request.
