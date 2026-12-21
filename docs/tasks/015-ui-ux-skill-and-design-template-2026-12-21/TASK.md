---
title: "UI/UX Skill External Source Routing & Anti-Generic DESIGN.md"
type: task
task_id: "015"
status: done # draft | approved | in-progress | done
created: "2026-12-21"
context_brief: "../../context/ui-ux-skill-and-design-template-2026-12-21/CONTEXT.md"
target_branch: "main"
task_branch: "feat/015-ui-ux-skill-and-design-template"
base_commit: "1e3208b"
tags: [task, ui-ux, design-system]
---

# 015: UI/UX Skill External Source Routing & Anti-Generic `DESIGN.md`

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/ui-ux-skill-and-design-template-2026-12-21/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0015`](../../adr/ADR-0015-ui-ux-external-source-routing-and-design-grill.md) (supersedes `ADR-0001`)
- **Governing Rules & Principles:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md), [`principles/kiss.md`](../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/open-closed.md`](../../../principles/open-closed.md)

## 2. Branch Allocation

| Field         | Value                                      |
| ------------- | ------------------------------------------ |
| Target Branch | `main`                                     |
| Task Branch   | `feat/015-ui-ux-skill-and-design-template` |
| Base Commit   | `1e3208b`                                  |

## 3. Phases

| Phase | File                                                                                 | Goal                                                                       | Depends On | Verification                                                               | Status |
| ----- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-ui-ux-skill-and-references.md`](./01-ui-ux-skill-and-references.md)             | Replace 4 static clones with hybrid source router + Design Grill reference | `—`        | `pnpm validate:strict`                                                     | `done` |
| `02`  | [`02-design-template-and-ux-contracts.md`](./02-design-template-and-ux-contracts.md) | Upgrade `templates/DESIGN.md` with grill state & anti-generic UX sections  | `01`       | `pnpm validate:strict && pnpm format:check`                                | `done` |
| `03`  | [`03-agent-rule-and-docs-alignment.md`](./03-agent-rule-and-docs-alignment.md)       | Align `ui-ux-agent`, `frontend.md`, guides, and synced indexes             | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Removing legacy `references/*.md` files requires updating `agents/ui-ux-agent/AGENT.md` and `skills/engineering/ui-ux/SKILL.md` in sync so link/orphan validators stay green (Phase 01 + 03).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/015-ui-ux-skill-and-design-template`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, tests)
- [x] Ready to open PR from `feat/015-ui-ux-skill-and-design-template` into `main`
