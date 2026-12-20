---
title: Productivity Skills Index
type: index
tags: [skills, productivity, workflow, context, plan, execute, ship]
---

# Productivity Workflow Skills (`skills/productivity/`)

End-to-end feature orchestration skills driving interactive pre-plan discovery (`context → grill-with-docs → adr → plan`) and autonomous post-plan delivery (`execute → test → review → ship`).

## Skills

| Skill     | File                                     | Primary Owner                                              | Purpose                                                                                                                                             |
| --------- | ---------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `context` | [`context/SKILL.md`](./context/SKILL.md) | [`pm-agent`](../../agents/pm-agent/AGENT.md)               | Ground requests into `CONTEXT-MAP.md` & `CONTEXT.md` and orchestrate pre-plan discovery gates                                                       |
| `adr`     | [`adr/SKILL.md`](./adr/SKILL.md)         | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Record user-approved 1-3-1 Architecture Decision Records under `docs/adr/`                                                                          |
| `plan`    | [`plan/SKILL.md`](./plan/SKILL.md)       | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Create an isolated Git task branch and phased `TASK.md` + `01-*.md` plan awaiting user approval                                                     |
| `execute` | [`execute/SKILL.md`](./execute/SKILL.md) | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Autonomously execute approved phases `01 → N` with targeted checks, 3-attempt circuit-breakers, and auto-chaining                                   |
| `ship`    | [`ship/SKILL.md`](./ship/SKILL.md)       | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Update host/API/index docs, verify quality gates, audit Conventional Commits, push `origin/<task_branch>`, and open/update a Conventional Commit PR |

<!-- factory-index:start -->

### Generated coverage links

- [`adr/SKILL.md`](adr/SKILL.md)
- [`context/SKILL.md`](context/SKILL.md)
- [`execute/SKILL.md`](execute/SKILL.md)
- [`plan/SKILL.md`](plan/SKILL.md)
- [`ship/SKILL.md`](ship/SKILL.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/engineering/`](../engineering/README.md) (`grill-with-docs`, `test`, `review`, `refactor`, `ui-ux`)
- **Starter Templates:** [`templates/`](../../templates/README.md) (`CONTEXT-MAP.md`, `CONTEXT.md`, `ADR.md`, `TASK.md`, `PHASE.md`, `FEATURE-DOC.md`)
- **Workflow Contract:** [`context/references/handoff.md`](./context/references/handoff.md) and [`plan/references/branching.md`](./plan/references/branching.md)
- **Global Rules & Evals:** [`rules/global/`](../../rules/global/README.md) and [`evals/`](../../evals/README.md)
