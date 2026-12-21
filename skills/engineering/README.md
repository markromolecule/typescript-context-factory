---
title: Engineering Skills Index
type: index
tags: [skills, engineering, testing, review, refactor, ui-ux]
---

# Engineering & Craft Skills (`skills/engineering/`)

Technical quality, interrogation, testing, code review, modularization, and UI/UX craft skills invoked either automatically inside the feature delivery pipeline or standalone via `/` and `$`.

## Skills

<!-- factory-index:start -->

| Entry                                                  | Summary                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`grill-with-docs/SKILL.md`](grill-with-docs/SKILL.md) | Relentlessly interview the user on a feature's CONTEXT.md with mandatory stop-and-wait Q&A turns to resolve ambiguities, sharpen boundaries, create minimal supporting docs (glossary), and trigger adr for architectural forks (/grill-with-docs, [GRILL]).                |
| [`refactor/SKILL.md`](refactor/SKILL.md)               | Refactor and modularize complex TypeScript code into clean, maintainable, single-responsibility modules guided by rules/typescript/ and principles/ while preserving public contracts and behavior (/refactor, [REFACTOR]).                                                 |
| [`review/SKILL.md`](review/SKILL.md)                   | Perform a holistic diff review for bugs, TypeScript rules, architectural principles, modularity, scalability, and UI DESIGN.md compliance, auto-fixing violations and re-verifying before shipping (/review, [REVIEW]).                                                     |
| [`test/SKILL.md`](test/SKILL.md)                       | Design and run targeted affected-module and adversarial end-to-end tests that hunt for bugs and unconsidered edge cases without cluttering the codebase or weakening failing assertions (/test, [TEST]).                                                                    |
| [`ui-ux/SKILL.md`](ui-ux/SKILL.md)                     | Audit mood boards, consult canonical external UI/UX sources (emilkowalski/apple-design, nextlevelbuilder/ui-ux-pro-max, live Apple HIG Markdown), grill layout and chrome choices, author repo-root DESIGN.md, and enforce anti-generic web/mobile craft (/ui-ux, [UI-UX]). |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`skills/README.md`](../README.md)
- **Sibling Category:** [`skills/productivity/`](../productivity/README.md) (`context → adr → plan → execute → ship`)
- **Enforced Rules & Principles:** [`rules/typescript/`](../../rules/typescript/README.md) and [`principles/`](../../principles/README.md)
- **Agents & Evals:** [`agents/`](../../agents/README.md) and [`evals/`](../../evals/README.md)
- **Schema & Validator:** [`schemas/skill.schema.json`](../../schemas/skill.schema.json) and [`skill-integrity.ts`](../../scripts/lib/validators/skill-integrity.ts)
