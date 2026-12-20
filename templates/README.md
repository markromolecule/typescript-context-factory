---
title: Templates Index
type: index
tags: [templates, context-engineering]
---

# Templates (`templates/`)

Starter Markdown templates for context briefs, ADRs, phased task plans, design systems, and pre-ship feature/API documentation. Every template enforces strict token budgets so agents read pointers instead of prose walls.

## Available Templates

| Template                             | Used By Skill                                                       | Destination in Host Repo                                          | Purpose                                                                                     |
| ------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [`CONTEXT-MAP.md`](./CONTEXT-MAP.md) | [`context`](../skills/productivity/context/SKILL.md)                | `docs/context/CONTEXT-MAP.md`                                     | Global pointer index for active feature contexts and ADRs (≤ 60 lines)                      |
| [`CONTEXT.md`](./CONTEXT.md)         | [`context`](../skills/productivity/context/SKILL.md)                | `docs/context/<feature>-<date>/CONTEXT.md`                        | Lean feature brief with `grill_status` tracking and Ready Gate (≤ 120 lines)                |
| [`GLOSSARY.md`](./GLOSSARY.md)       | [`grill-with-docs`](../skills/engineering/grill-with-docs/SKILL.md) | `docs/context/<feature>-<date>/docs/glossary.md`                  | Optional domain glossary created only when terms are ambiguous                              |
| [`ADR.md`](./ADR.md)                 | [`adr`](../skills/productivity/adr/SKILL.md)                        | `docs/adr/ADR-NNNN-<slug>.md`                                     | Compact 1-3-1 Architecture Decision Record (≤ 80 lines)                                     |
| [`TASK.md`](./TASK.md)               | [`plan`](../skills/productivity/plan/SKILL.md)                      | `docs/tasks/<NNN>-<feature>-<date>/TASK.md`                       | Master phased execution plan linked to `CONTEXT.md` and `task_branch` (≤ 70 lines)          |
| [`PHASE.md`](./PHASE.md)             | [`plan`](../skills/productivity/plan/SKILL.md)                      | `docs/tasks/<NNN>-<feature>-<date>/0k-<desc>.md`                  | Per-phase execution contract (`Objective`, `Scope`, `Tasks`, `Verification`)                |
| [`DESIGN.md`](./DESIGN.md)           | [`ui-ux`](../skills/engineering/ui-ux/SKILL.md)                     | `DESIGN.md` (host repo root)                                      | Mood-board-grounded web/mobile design system and anti-slop token contract                   |
| [`FEATURE-DOC.md`](./FEATURE-DOC.md) | [`ship`](../skills/productivity/ship/SKILL.md)                      | `docs/api/<domain>/<resource>.md` or `docs/features/<feature>.md` | Host-first fallback template for documenting new API endpoints and features before shipping |

<!-- factory-index:start -->

### Generated coverage links

- [`ADR.md`](ADR.md)
- [`CONTEXT-MAP.md`](CONTEXT-MAP.md)
- [`CONTEXT.md`](CONTEXT.md)
- [`DESIGN.md`](DESIGN.md)
- [`FEATURE-DOC.md`](FEATURE-DOC.md)
- [`GLOSSARY.md`](GLOSSARY.md)
- [`PHASE.md`](PHASE.md)
- [`TASK.md`](TASK.md)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Consuming Skills:** [`skills/`](../skills/README.md) (compatibility paths verified by [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts))
- **Live Examples in This Repo:** [`docs/context/`](../docs/context/README.md), [`docs/adr/`](../docs/adr/README.md), and [`docs/tasks/`](../docs/tasks/README.md)
