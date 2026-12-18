---
title: Skills Index
type: index
tags: [skills, context-engineering]
---

# Skills (`.skills/`)

Canonical, token-efficient agent skills (each `SKILL.md` ≤ 120 lines) exported flat to AI clients via `pnpm sync-skills`:

## Productivity Workflow

- [`context`](./productivity/context/SKILL.md) — Ground feature requests into `CONTEXT-MAP.md` & `CONTEXT.md` and orchestrate pre-plan discovery.
- [`adr`](./productivity/adr/SKILL.md) — Record user-approved 1-3-1 Architecture Decision Records under `docs/adr/`.
- [`plan`](./productivity/plan/SKILL.md) — Create an isolated task branch and phased `TASK.md` + `01-*.md` plan awaiting user approval.
- [`execute`](./productivity/execute/SKILL.md) — Autonomously run approved phases `01 → N` with targeted checks, 3-attempt circuit-breakers, and automatic `test → review → ship` handoff.
- [`ship`](./productivity/ship/SKILL.md) — Document new endpoints/features host-first (`.templates/FEATURE-DOC.md` fallback), run final verification, audit Conventional Commits, push to `origin/<task_branch>`, and open/update a Conventional Commit PR.

## Engineering & Craft

- [`grill-with-docs`](./engineering/grill-with-docs/SKILL.md) — Stop-and-wait design interrogation to resolve ambiguities and sharpen `CONTEXT.md`.
- [`test`](./engineering/test/SKILL.md) — Targeted affected-module and failure-seeking end-to-end testing (never weaken failing assertions).
- [`review`](./engineering/review/SKILL.md) — Holistic diff audit for bugs, `.rules/typescript/`, `.principles/`, modularity, and `DESIGN.md` with auto-fixes.
- [`refactor`](./engineering/refactor/SKILL.md) — Contract-preserving TypeScript modularization guided by `.rules/typescript/` & `.principles/`.
- [`ui-ux`](./engineering/ui-ux/SKILL.md) — Mood-board pre-requisite audit, repo-root `DESIGN.md` creation, and four-pillar anti-slop UI reviews.
