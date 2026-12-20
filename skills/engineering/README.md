---
title: Engineering Skills Index
type: index
tags: [skills, engineering, testing, review, refactor, ui-ux]
---

# Engineering & Craft Skills (`skills/engineering/`)

Technical quality, interrogation, testing, code review, modularization, and UI/UX craft skills invoked either automatically inside the feature delivery pipeline or standalone via `/` and `$`.

## Skills

| Skill             | File                                                     | Primary Owner                                              | Purpose                                                                                                                     |
| ----------------- | -------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `grill-with-docs` | [`grill-with-docs/SKILL.md`](./grill-with-docs/SKILL.md) | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Mandatory stop-and-wait design interrogation to resolve ambiguities and sharpen `CONTEXT.md`                                |
| `test`            | [`test/SKILL.md`](./test/SKILL.md)                       | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Targeted affected-module and adversarial failure-seeking E2E testing (never weaken failing assertions)                      |
| `review`          | [`review/SKILL.md`](./review/SKILL.md)                   | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Holistic branch diff review for bugs, `rules/typescript/`, `principles/`, modularity, docs, and `DESIGN.md` with auto-fixes |
| `refactor`        | [`refactor/SKILL.md`](./refactor/SKILL.md)               | [`architect-agent`](../../agents/architect-agent/AGENT.md) | Contract-preserving TypeScript modularization guided by `rules/typescript/` & `principles/`                                 |
| `ui-ux`           | [`ui-ux/SKILL.md`](./ui-ux/SKILL.md)                     | [`ui-ux-agent`](../../agents/ui-ux-agent/AGENT.md)         | Mood-board pre-requisite audit, repo-root `DESIGN.md` creation, and four-pillar anti-slop UI reviews                        |

<!-- factory-index:start -->

### Generated coverage links

- [`grill-with-docs/SKILL.md`](grill-with-docs/SKILL.md)
- [`refactor/SKILL.md`](refactor/SKILL.md)
- [`review/SKILL.md`](review/SKILL.md)
- [`test/SKILL.md`](test/SKILL.md)
- [`ui-ux/SKILL.md`](ui-ux/SKILL.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/productivity/`](../productivity/README.md) (`context → adr → plan → execute → ship`)
- **Enforced Rules & Principles:** [`rules/typescript/`](../../rules/typescript/README.md) and [`principles/`](../../principles/README.md)
- **Agents & Evals:** [`agents/`](../../agents/README.md) and [`evals/`](../../evals/README.md)
- **Schema & Validator:** [`schemas/skill.schema.json`](../../schemas/skill.schema.json) and [`skill-integrity.ts`](../../scripts/lib/validators/skill-integrity.ts)
