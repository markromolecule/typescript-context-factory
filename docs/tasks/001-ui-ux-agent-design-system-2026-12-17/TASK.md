---
title: "UI/UX Agent, Design System Skill & DESIGN.md Template"
type: task
task_id: "001"
status: done
created: "2026-12-17"
context_brief: "../../context/ui-ux-agent-design-system-2026-12-17/CONTEXT.md"
target_branch: "main"
task_branch: "feat/001-ui-ux-agent-design-system"
base_commit: "03d2ac1"
tags: [task, ui-ux, design-system]
---

# 001: UI/UX Agent, Design System Skill & `DESIGN.md` Template

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/ui-ux-agent-design-system-2026-12-17/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0001`](../../adr/ADR-0001-ui-ux-design-system-architecture.md)
- **Governing Rules & Principles:** [`frontend.md`](../../../.rules/typescript/ui/frontend.md), [`pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`single-responsibility.md`](../../../.principles/single-responsibility.md), [`open-closed.md`](../../../.principles/open-closed.md), [`kiss.md`](../../../.principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                |
| ------------- | ------------------------------------ |
| Target Branch | `main`                               |
| Task Branch   | `feat/001-ui-ux-agent-design-system` |
| Base Commit   | `03d2ac1`                            |

## 3. Phases

| Phase | File                                                                                         | Goal                                                                           | Depends On | Verification                                                                         | Status |
| ----- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------ | ------ |
| `01`  | [`01-design-template-and-enforcement-rule.md`](./01-design-template-and-enforcement-rule.md) | Author `.templates/DESIGN.md` and `DESIGN.md` read-first rule in `frontend.md` | `—`        | `pnpm validate:strict && pnpm format:check`                                          | `done` |
| `02`  | [`02-ui-ux-skill-and-craft-references.md`](./02-ui-ux-skill-and-craft-references.md)         | Author `.skills/engineering/ui-ux/` (`SKILL.md`, `openai.yaml`, 4 pillar refs) | `01`       | `wc -l .skills/engineering/ui-ux/SKILL.md && pnpm validate:strict`                   | `done` |
| `03`  | [`03-ui-ux-agent-and-reference-sync.md`](./03-ui-ux-agent-and-reference-sync.md)             | Author `.agents/ui-ux-agent/` prompts/spec & fix stale `ux-agent` links        | `02`       | `grep -rn "ux-agent" .agents .skills && pnpm validate:strict`                        | `done` |
| `04`  | [`04-cli-scaffold-design-and-validation.md`](./04-cli-scaffold-design-and-validation.md)     | Add `ctx scaffold design` CLI subcommand & run full factory verification       | `01`, `03` | `pnpm typecheck && pnpm validate:strict && pnpm ctx install --targets all --dry-run` | `done` |

## 4. Risks & Blockers

- Local `node_modules` lacks installed dependencies (`yaml`, `ajv`, `typescript`); run `pnpm install` before executing CLI validation commands in Phase 01–04.
- `SKILL.md` must stay ≤ 120 lines (`skill-integrity.ts:12`) and link all 4 `references/*.md` files plus `.agents/ui-ux-agent/AGENT.md`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/001-ui-ux-agent-design-system`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm validate:strict`, `pnpm format:check`)
- [x] Ready to open PR from `feat/001-ui-ux-agent-design-system` into `main`
