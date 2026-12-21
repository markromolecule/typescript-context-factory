---
title: Skills Index
type: index
tags: [skills, context-engineering]
---

# Skills (`skills/`)

Canonical, token-efficient agent skills (each `SKILL.md` ≤ 120 lines) exported as flat skill folders with rewritten portable links into AI clients via [`scripts/sync-skills.ts`](../scripts/sync-skills.ts).

## Categories & Skills

<!-- factory-index:start -->

| Entry                                                                          | Summary                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`engineering`](engineering)                                                   | Technical quality, interrogation, testing, code review, modularization, and UI/UX craft skills invoked either automatically inside the feature delivery pipeline or standalone via `/` and `$`.                                                                                                                               |
| [`engineering/grill-with-docs/SKILL.md`](engineering/grill-with-docs/SKILL.md) | Relentlessly interview the user on a feature's CONTEXT.md with mandatory stop-and-wait Q&A turns to resolve ambiguities, sharpen boundaries, create minimal supporting docs (glossary), and trigger adr for architectural forks (/grill-with-docs, [GRILL]).                                                                  |
| [`engineering/refactor/SKILL.md`](engineering/refactor/SKILL.md)               | Refactor and modularize complex TypeScript code into clean, maintainable, single-responsibility modules guided by rules/typescript/ and principles/ while preserving public contracts and behavior (/refactor, [REFACTOR]).                                                                                                   |
| [`engineering/review/SKILL.md`](engineering/review/SKILL.md)                   | Perform a holistic diff review for bugs, TypeScript rules, architectural principles, modularity, scalability, and UI DESIGN.md compliance, auto-fixing violations and re-verifying before shipping (/review, [REVIEW]).                                                                                                       |
| [`engineering/test/SKILL.md`](engineering/test/SKILL.md)                       | Design and run targeted affected-module and adversarial end-to-end tests that hunt for bugs and unconsidered edge cases without cluttering the codebase or weakening failing assertions (/test, [TEST]).                                                                                                                      |
| [`engineering/ui-ux/SKILL.md`](engineering/ui-ux/SKILL.md)                     | Audit mood boards, consult canonical external UI/UX sources (emilkowalski/apple-design, nextlevelbuilder/ui-ux-pro-max, live Apple HIG Markdown), grill layout and chrome choices, author repo-root DESIGN.md, and enforce anti-generic web/mobile craft (/ui-ux, [UI-UX]).                                                   |
| [`productivity`](productivity)                                                 | End-to-end feature orchestration skills driving interactive pre-plan discovery (`context → grill-with-docs → adr → plan`) and autonomous post-plan delivery (`execute → test → review → ship`).                                                                                                                               |
| [`productivity/adr/SKILL.md`](productivity/adr/SKILL.md)                       | Analyze and record a durable architecture decision under docs/adr/ using the 1-3-1 rule, repository evidence, explicit tradeoffs, and user approval before syncing a 1-line link back into CONTEXT.md and CONTEXT-MAP.md (/adr, [ADR]).                                                                                       |
| [`productivity/context/SKILL.md`](productivity/context/SKILL.md)               | Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by enforcing mandatory grill-with-docs interrogation and user-approved adr decisions before plan handoff (/context, [CONTEXT]).                                                                   |
| [`productivity/execute/SKILL.md`](productivity/execute/SKILL.md)               | Autonomously execute an approved phased TASK.md from Phase 01 through Phase N on task_branch—creating one atomic Conventional Commit per verified phase, chaining test and review, and pausing at the Pre-PR Review Gate before grouped ship unless auto-ship is opted in (/execute, [EXECUTE]).                              |
| [`productivity/plan/SKILL.md`](productivity/plan/SKILL.md)                     | Turn a ready, grilled CONTEXT.md handoff into an isolated Git task branch and a structured, phased implementation plan under docs/tasks/ using TASK.md and PHASE.md templates without writing production code (/plan, [PLAN]).                                                                                                |
| [`productivity/ship/SKILL.md`](productivity/ship/SKILL.md)                     | Run zero-script agent-driven shipping via native git and gh CLI—document changes in CHANGELOG.md ([Unreleased]), update host-first docs, verify local checks & Conventional Commits, open/update a PR from templates/PR.md, watch CI/CD & PR reviews (<= 3 cycles), and handle opt-in gated Git release tags (/ship, [SHIP]). |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Owning Agents:** [`agents/`](../agents/README.md) (bidirectional `AGENT.md` ↔ `SKILL.md` links)
- **Templates & Rules:** [`templates/`](../templates/README.md), [`rules/`](../rules/README.md), and [`principles/`](../principles/README.md)
- **Validation & Sync:** [`schemas/skill.schema.json`](../schemas/skill.schema.json), [`skill-integrity.ts`](../scripts/lib/validators/skill-integrity.ts), and [`scripts/sync-skills.ts`](../scripts/sync-skills.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)
