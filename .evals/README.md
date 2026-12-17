---
title: Evaluations Index
type: index
tags: [evals, context-engineering]
---

# Evaluations (`.evals/`)

Evaluation suites, fixtures, and rubrics for verifying that rules, principles, skills, and agents produce accurate TypeScript outputs:

- [`context-to-plan`](./context-to-plan/eval.json) — Verifies pre-plan workflow gates (`context → grill-with-docs → adr → plan`), mandatory stop-and-wait pauses, `grill_status` checks, and anti-bloat budgets.
- [`autonomous-delivery`](./autonomous-delivery/eval.json) — Verifies post-plan autonomous delivery (`execute → test → review → ship`), failure-seeking E2E testing, endpoint documentation, 3-attempt circuit-breakers, and `task_branch`-only shipping.

> Generated run artifacts under `.evals/results/` are excluded from Git and Prettier.
