---
title: Context Map
type: context-map
updated: YYYY-MM-DD
---

# Context Map

> **Token Budget:** Pointer index only (target ≤ 60 lines). Link to documents with 1-line summaries; never copy specs, ADRs, or source code here.

## Active Feature Contexts

| Feature     | Status  | Context Brief                                                  | Task Plan                                                             | Task Branch           | Owner Agent |
| ----------- | ------- | -------------------------------------------------------------- | --------------------------------------------------------------------- | --------------------- | ----------- |
| `<feature>` | `draft` | [`<feature>-<date>/CONTEXT.md`](./<feature>-<date>/CONTEXT.md) | [`TASK.md`](../tasks/<task#>-<feature>-<date>/TASK.md) (once planned) | `feat/<task#>-<slug>` | `pm-agent`  |

## Architecture Decision Records (`docs/adr/`)

| ID         | Decision                 | Status     | ADR                                               | Related Feature |
| ---------- | ------------------------ | ---------- | ------------------------------------------------- | --------------- |
| `ADR-0001` | `<short decision title>` | `accepted` | [`ADR-0001-<slug>.md`](../adr/ADR-0001-<slug>.md) | `<feature>`     |

## Key Codebase Pointers

| Boundary / Module | Path                     | Why It Matters     |
| ----------------- | ------------------------ | ------------------ |
| `<module>`        | `src/modules/<feature>/` | `<1-line summary>` |
