---
title: Evaluations Index
type: index
tags: [evals, context-engineering]
---

# Evaluations (`evals/`)

Evaluation suites, fixtures, and rubrics verifying that rules, principles, skills, and agents reliably uphold pre-plan gates and post-plan autonomous delivery standards.

## Suites

| Suite                 | File                                                               | Scope                                                                                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `context-to-plan`     | [`context-to-plan/eval.json`](./context-to-plan/eval.json)         | Verifies pre-plan workflow gates (`context → grill-with-docs → adr → plan`), mandatory stop-and-wait pauses, `grill_status` checks, and anti-bloat budgets                                            |
| `autonomous-delivery` | [`autonomous-delivery/eval.json`](./autonomous-delivery/eval.json) | Verifies post-plan autonomous delivery (`execute → test → review → ship`), failure-seeking E2E testing, dual-surface API/README docs, 3-attempt circuit-breakers, and Conventional Commit PR shipping |

> Generated run artifacts under `evals/results/` are excluded from Git, Prettier, and dynamic index discovery.

<!-- factory-index:start -->

### Generated coverage links

- [`autonomous-delivery/eval.json`](autonomous-delivery/eval.json)
- [`context-to-plan/eval.json`](context-to-plan/eval.json)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Schema & Validation:** [`schemas/eval.schema.json`](../schemas/eval.schema.json) — [`context-loader.ts`](../scripts/lib/loaders/context-loader.ts) verifies every `targetSkills`, `targetAgents`, and `targetRules` path exists on disk.
- **Evaluated Artifacts:** [`skills/`](../skills/README.md), [`agents/`](../agents/README.md), and [`rules/`](../rules/README.md)
