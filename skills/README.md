---
title: Skills Index
type: index
tags: [skills, context-engineering]
---

# Skills (`skills/`)

Canonical, token-efficient agent skills (each `SKILL.md` ≤ 120 lines) exported as flat skill folders with rewritten portable links into AI clients via [`scripts/sync-skills.ts`](../scripts/sync-skills.ts).

## Categories

- [**Productivity Workflow (`productivity/`)**](./productivity/README.md) — End-to-end delivery orchestration (`context → adr → plan → execute → ship`).
- [**Engineering & Craft (`engineering/`)**](./engineering/README.md) — Technical interrogation, testing, holistic review, refactoring, and UI/UX craft (`grill-with-docs`, `test`, `review`, `refactor`, `ui-ux`).

## Productivity Workflow

- [`context`](./productivity/context/SKILL.md) — Ground feature requests into `CONTEXT-MAP.md` & `CONTEXT.md` and orchestrate pre-plan discovery.
- [`adr`](./productivity/adr/SKILL.md) — Record user-approved 1-3-1 Architecture Decision Records under `docs/adr/`.
- [`plan`](./productivity/plan/SKILL.md) — Create an isolated task branch and phased `TASK.md` + `01-*.md` plan awaiting user approval.
- [`execute`](./productivity/execute/SKILL.md) — Autonomously run approved phases `01 → N` with targeted checks, 3-attempt circuit-breakers, and automatic `test → review → ship` handoff.
- [`ship`](./productivity/ship/SKILL.md) — Document new endpoints/features host-first (`templates/FEATURE-DOC.md` fallback), update affected READMEs, run final verification, audit Conventional Commits, push to `origin/<task_branch>`, and open/update a Conventional Commit PR.

## Engineering & Craft

- [`grill-with-docs`](./engineering/grill-with-docs/SKILL.md) — Stop-and-wait design interrogation to resolve ambiguities and sharpen `CONTEXT.md`.
- [`test`](./engineering/test/SKILL.md) — Targeted affected-module and failure-seeking end-to-end testing (never weaken failing assertions).
- [`review`](./engineering/review/SKILL.md) — Holistic diff audit for bugs, `rules/typescript/`, `principles/`, modularity, docs, and `DESIGN.md` with auto-fixes.
- [`refactor`](./engineering/refactor/SKILL.md) — Contract-preserving TypeScript modularization guided by `rules/typescript/` & `principles/`.
- [`ui-ux`](./engineering/ui-ux/SKILL.md) — Mood-board pre-requisite audit, repo-root `DESIGN.md` creation, and four-pillar anti-slop UI reviews.

<!-- factory-index:start -->

### Generated coverage links

- [`engineering`](engineering)
- [`engineering/grill-with-docs/SKILL.md`](engineering/grill-with-docs/SKILL.md)
- [`engineering/refactor/SKILL.md`](engineering/refactor/SKILL.md)
- [`engineering/review/SKILL.md`](engineering/review/SKILL.md)
- [`engineering/test/SKILL.md`](engineering/test/SKILL.md)
- [`engineering/ui-ux/SKILL.md`](engineering/ui-ux/SKILL.md)
- [`productivity`](productivity)
- [`productivity/adr/SKILL.md`](productivity/adr/SKILL.md)
- [`productivity/context/SKILL.md`](productivity/context/SKILL.md)
- [`productivity/execute/SKILL.md`](productivity/execute/SKILL.md)
- [`productivity/plan/SKILL.md`](productivity/plan/SKILL.md)
- [`productivity/ship/SKILL.md`](productivity/ship/SKILL.md)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Owning Agents:** [`agents/`](../agents/README.md) (bidirectional `AGENT.md` ↔ `SKILL.md` links enforced by [`cross-references.ts`](../scripts/lib/validators/cross-references.ts))
- **Templates & Rules:** [`templates/`](../templates/README.md), [`rules/`](../rules/README.md), and [`principles/`](../principles/README.md)
- **Validation & Sync:** [`schemas/skill.schema.json`](../schemas/skill.schema.json), [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts), and [`scripts/sync-skills.ts`](../scripts/sync-skills.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)
