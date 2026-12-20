---
title: Feature Contexts Index
type: index
tags: [docs, context, discovery, workflow]
---

# Feature Contexts (`docs/context/`)

Token-efficient feature discovery briefs (`CONTEXT.md`, ≤ 120 lines) produced by the [`context`](../../skills/productivity/context/SKILL.md) and [`grill-with-docs`](../../skills/engineering/grill-with-docs/SKILL.md) skills before planning begins.

## Single-Source Live Registry

Per [`ADR-0007`](../adr/ADR-0007-readme-index-graph-and-completeness-validation.md), **all active feature contexts and accepted ADRs are tracked in one place** to avoid duplicate tables drifting out of sync:

- [**`CONTEXT-MAP.md`**](./CONTEXT-MAP.md) — Live pointer table of every `docs/context/<feature>-<date>/CONTEXT.md`, its `status`, linked `TASK.md`, `task_branch`, and accepted ADRs.

> [`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts) automatically verifies in `pnpm validate:strict` that every `CONTEXT.md` under `docs/context/` and every `accepted` ADR under `docs/adr/` is linked in [`CONTEXT-MAP.md`](./CONTEXT-MAP.md).

<!-- factory-index:start -->

### Generated coverage links

- [`CONTEXT-MAP.md`](CONTEXT-MAP.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`docs/README.md`](../README.md)
- **Templates:** [`templates/CONTEXT-MAP.md`](../../templates/CONTEXT-MAP.md), [`templates/CONTEXT.md`](../../templates/CONTEXT.md), [`templates/GLOSSARY.md`](../../templates/GLOSSARY.md)
- **Owning Skills & Agents:** [`context`](../../skills/productivity/context/SKILL.md) (`pm-agent`), [`grill-with-docs`](../../skills/engineering/grill-with-docs/SKILL.md) (`architect-agent`)
- **Staleness Guard:** [`scripts/check-staleness.ts`](../../scripts/check-staleness.ts) flags briefs stuck in `draft` or `grilling` for more than 14 days.
