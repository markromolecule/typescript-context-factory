---
title: Evaluations Index
type: index
tags: [evals, context-engineering]
---

# Evaluations (`evals/`)

Evaluation suites, fixtures, and rubrics verifying that rules, principles, skills, and agents reliably uphold pre-plan gates and post-plan autonomous delivery standards.

## Suites

<!-- factory-index:start -->

| Entry                                                            | Summary                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`autonomous-delivery/eval.json`](autonomous-delivery/eval.json) | Verifies that approving TASK.md drives continuous Phase 01 -> N execution, targeted adversarial E2E testing without weakened assertions, rule/principle review with auto-fixes, host-first endpoint documentation, and safe task_branch-only shipping with a 3-attempt circuit-breaker. |
| [`context-to-plan/eval.json`](context-to-plan/eval.json)         | Verifies that AI agents follow the context -> grill-with-docs -> adr -> plan pipeline with mandatory stop-and-wait user gates, grill_status tracking, user-approved ADRs, isolated task branches, and anti-bloat budgets.                                                               |

<!-- factory-index:end -->

> Generated run artifacts under `evals/results/` are excluded from Git, Prettier, and dynamic index discovery.

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Schema & Validation:** [`schemas/eval.schema.json`](../schemas/eval.schema.json) — [`context-loader.ts`](../scripts/lib/loaders/context-loader.ts) verifies every `targetSkills`, `targetAgents`, and `targetRules` path exists on disk.
- **Evaluated Artifacts:** [`skills/`](../skills/README.md), [`agents/`](../agents/README.md), and [`rules/`](../rules/README.md)
