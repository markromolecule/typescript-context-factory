---
title: Documentation Index
type: index
tags: [docs, context-engineering]
---

# Documentation (`docs/`)

Guides, architecture decisions, feature discovery briefs, and phased execution plans for the TypeScript Context Factory.

## Documentation Hubs

| Section                | Directory                         | Purpose                                                                                                                               |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Developer Guides       | [`guide/`](./guide/README.md)     | Start here: Git submodule setup ([`HOME.md`](./guide/HOME.md)), AI skill syncing, feature workflow, architecture map, and maintenance |
| Architecture Decisions | [`adr/`](./adr/README.md)         | Accepted 1-3-1 Architecture Decision Records (`ADR-0001` … `ADR-0007`)                                                                |
| Feature Contexts       | [`context/`](./context/README.md) | Feature discovery briefs indexed via the single-source [`CONTEXT-MAP.md`](./context/CONTEXT-MAP.md)                                   |
| Phased Task Plans      | [`tasks/`](./tasks/README.md)     | Sequential `TASK.md` + `0k-*.md` execution plans created by `plan`                                                                    |

<!-- factory-index:start -->

### Generated coverage links

- [`adr`](adr)
- [`context`](context)
- [`guide`](guide)
- [`tasks`](tasks)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Starter Templates:** [`templates/`](../templates/README.md)
- **Delivery Workflow Skills:** [`skills/productivity/`](../skills/productivity/README.md) (`context → adr → plan → execute → ship`)
- **Automated Index Guard:** [`index-integrity.ts`](../scripts/lib/validators/index-integrity.ts) validates every link and completeness rule across `docs/`.
