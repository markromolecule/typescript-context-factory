---
title: Productivity Skills Index
type: index
tags: [skills, productivity, workflow, context, plan, execute, ship]
---

# Productivity Workflow Skills (`skills/productivity/`)

End-to-end feature orchestration skills driving interactive pre-plan discovery (`context → grill-with-docs → adr → plan`) and autonomous post-plan delivery (`execute → test → review → ship`).

## Skills

<!-- factory-index:start -->

| Entry                                  | Summary                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`adr/SKILL.md`](adr/SKILL.md)         | Analyze and record a durable architecture decision under docs/adr/ using the 1-3-1 rule, repository evidence, explicit tradeoffs, and user approval before syncing a 1-line link back into CONTEXT.md and CONTEXT-MAP.md (/adr, [ADR]).                                                                                       |
| [`context/SKILL.md`](context/SKILL.md) | Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by enforcing mandatory grill-with-docs interrogation and user-approved adr decisions before plan handoff (/context, [CONTEXT]).                                                                   |
| [`execute/SKILL.md`](execute/SKILL.md) | Autonomously execute an approved phased TASK.md from Phase 01 through Phase N on task_branch—creating one atomic Conventional Commit per verified phase, chaining test and review, and pausing at the Pre-PR Review Gate before grouped ship unless auto-ship is opted in (/execute, [EXECUTE]).                              |
| [`plan/SKILL.md`](plan/SKILL.md)       | Turn a ready, grilled CONTEXT.md handoff into an isolated Git task branch and a structured, phased implementation plan under docs/tasks/ using TASK.md and PHASE.md templates without writing production code (/plan, [PLAN]).                                                                                                |
| [`ship/SKILL.md`](ship/SKILL.md)       | Run zero-script agent-driven shipping via native git and gh CLI—document changes in CHANGELOG.md ([Unreleased]), update host-first docs, verify local checks & Conventional Commits, open/update a PR from templates/PR.md, watch CI/CD & PR reviews (<= 3 cycles), and handle opt-in gated Git release tags (/ship, [SHIP]). |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/engineering/`](../engineering/README.md) (`grill-with-docs`, `test`, `review`, `refactor`, `ui-ux`)
- **Starter Templates:** [`templates/`](../../templates/README.md) (`CONTEXT-MAP.md`, `CONTEXT.md`, `ADR.md`, `TASK.md`, `PHASE.md`, `FEATURE-DOC.md`)
- **Workflow Contract:** [`context/references/handoff.md`](./context/references/handoff.md) and [`plan/references/branching.md`](./plan/references/branching.md)
- **Global Rules & Evals:** [`rules/global/`](../../rules/global/README.md) and [`evals/`](../../evals/README.md)
