---
title: Documentation Index
type: index
tags: [docs, context-engineering]
---

# Documentation (`docs/`)

Guides, architecture decisions, feature discovery briefs, and phased execution plans for the TypeScript Context Factory.

## Documentation Hubs

<!-- factory-index:start -->

| Entry                | Summary                                                                                                                                                                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`adr`](adr)         | Compact, user-approved 1-3-1 records capturing material, hard-to-reverse architectural choices for the TypeScript Context Factory. Every ADR follows `templates/ADR.md` (≤ 80 lines) and is created via `adr`.                |
| [`context`](context) | Token-efficient feature discovery briefs (`CONTEXT.md`, ≤ 120 lines) produced by `context` and `grill-with-docs` before planning begins.                                                                                      |
| [`guide`](guide)     | Step-by-step onboarding and operational guides for mounting `typescript-context-factory` as a top-level Git submodule in your TypeScript repository, syncing skills to your AI tools, and running the full delivery workflow. |
| [`tasks`](tasks)     | Sequential, phased implementation plans (`TASK.md` + `01-*.md` … `0N-*.md`) scaffolded by `plan` from `ready` context briefs and executed autonomously via `execute`.                                                         |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Starter Templates:** [`templates/`](../templates/README.md)
- **Delivery Workflow Skills:** [`skills/productivity/`](../skills/productivity/README.md) (`context → adr → plan → execute → ship`)
- **Automated Index Guard:** [`index-integrity.ts`](../scripts/lib/validators/index-integrity.ts) validates every link and completeness rule across `docs/`.
