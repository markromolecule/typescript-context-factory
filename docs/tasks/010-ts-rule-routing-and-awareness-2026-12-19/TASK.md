---
title: "Lightweight TypeScript Rule Routing & Agent Awareness"
type: task
task_id: "010"
status: done # draft | approved | in-progress | done
created: "2026-12-19"
context_brief: "../../context/ts-rule-routing-and-awareness-2026-12-19/CONTEXT.md"
target_branch: "main"
task_branch: "feat/010-ts-rule-routing-and-awareness"
base_commit: "ed972cf"
tags: [task, routing, rules, typescript, monorepo]
---

# 010: Lightweight TypeScript Rule Routing & Agent Awareness

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/ts-rule-routing-and-awareness-2026-12-19/CONTEXT.md)
- **Accepted ADRs:** None required.
- **Governing Rules & Principles:** [`type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../.principles/kiss.md), [`single-responsibility.md`](../../../.principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                    |
| ------------- | ---------------------------------------- |
| Target Branch | `main`                                   |
| Task Branch   | `feat/010-ts-rule-routing-and-awareness` |
| Base Commit   | `ed972cf`                                |

## 3. Phases

| Phase | File                                                                                                               | Goal                                                                      | Depends On | Verification                                                               | Status |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------- | ------ |
| `01`  | [`01-root-agnostic-rule-globs-and-workspace-guidance.md`](./01-root-agnostic-rule-globs-and-workspace-guidance.md) | Normalize TS rule globs to `**/` & add inline workspace guidance          | `—`        | `pnpm validate:strict && pnpm format:check`                                | `done` |
| `02`  | [`02-resolver-layers-and-summary-output.md`](./02-resolver-layers-and-summary-output.md)                           | Add `--layers`, default `path — description` output & unit tests          | `01`       | `pnpm typecheck && pnpm test`                                              | `done` |
| `03`  | [`03-skill-guide-and-index-alignment.md`](./03-skill-guide-and-index-alignment.md)                                 | Align `AGENTS.md`, skills, guides & indexes with pre-code rule resolution | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Preserving JSON `rules: string[]` backward compatibility in `resolve-context.ts` while adding `ruleDescriptions` and default `- <path> — <description>` compact text formatting.
- Keeping `.skills/productivity/{plan,execute}/SKILL.md` strictly ≤ 120 lines and `CONTEXT-MAP.md` ≤ 60 lines.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/010-ts-rule-routing-and-awareness`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm format:check`)
- [x] Ready to open PR from `feat/010-ts-rule-routing-and-awareness` into `main`
