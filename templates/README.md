---
title: Templates Index
type: index
tags: [templates, context-engineering]
---

# Templates (`templates/`)

Starter Markdown templates for context briefs, ADRs, phased task plans, design systems, Pull Requests, changelogs, and pre-ship feature/API documentation. Every template enforces strict token budgets so agents read pointers instead of prose walls.

## Available Templates

<!-- factory-index:start -->

| Entry                              | Summary                          |
| ---------------------------------- | -------------------------------- |
| [`ADR.md`](ADR.md)                 | <Short Decision Title>           |
| [`CHANGELOG.md`](CHANGELOG.md)     | Changelog                        |
| [`CONTEXT-MAP.md`](CONTEXT-MAP.md) | Context Map                      |
| [`CONTEXT.md`](CONTEXT.md)         | Context: <Feature Name>          |
| [`DESIGN.md`](DESIGN.md)           | Design System: {{project_name}}  |
| [`FEATURE-DOC.md`](FEATURE-DOC.md) | <Feature or Endpoint Group Name> |
| [`GLOSSARY.md`](GLOSSARY.md)       | Glossary: <Feature Name>         |
| [`PHASE.md`](PHASE.md)             | {{title}}                        |
| [`PR.md`](PR.md)                   | Pull Request                     |
| [`TASK.md`](TASK.md)               | {{title}}                        |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Consuming Skills:** [`skills/`](../skills/README.md) (compatibility paths verified by [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts))
- **Live Examples in This Repo:** [`docs/context/`](../docs/context/README.md), [`docs/adr/`](../docs/adr/README.md), and [`docs/tasks/`](../docs/tasks/README.md)
