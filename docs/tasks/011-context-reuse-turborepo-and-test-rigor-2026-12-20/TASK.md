---
title: "Context/Branch Reuse, Turborepo @packages Standard & Anti-Sugarcoating Test Rigor"
type: task
task_id: "011"
status: done # draft | approved | in-progress | done
created: "2026-12-20"
context_brief: "../../context/context-reuse-turborepo-and-test-rigor-2026-12-20/CONTEXT.md"
target_branch: "main"
task_branch: "feat/011-context-reuse-turborepo-and-test-rigor"
base_commit: "0333226"
tags: [task, workflow, monorepo, testing]
---

# 011: Context/Branch Reuse, Turborepo `@packages` Standard & Anti-Sugarcoating Test Rigor

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/context-reuse-turborepo-and-test-rigor-2026-12-20/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0009`](../../adr/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md)
- **Governing Rules & Principles:** [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.rules/typescript/common/project-structure.md`](../../../.rules/typescript/common/project-structure.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/dependency-inversion.md`](../../../.principles/dependency-inversion.md), [`.principles/law-of-demeter-tell-dont-ask.md`](../../../.principles/law-of-demeter-tell-dont-ask.md), [`.principles/kiss.md`](../../../.principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                             |
| ------------- | ------------------------------------------------- |
| Target Branch | `main`                                            |
| Task Branch   | `feat/011-context-reuse-turborepo-and-test-rigor` |
| Base Commit   | `0333226`                                         |

## 3. Phases

| Phase | File                                                                             | Goal                                                                      | Depends On | Verification                                                                 | Status |
| ----- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------- | ------ |
| `01`  | [`01-context-plan-amend-mode.md`](./01-context-plan-amend-mode.md)               | Add New vs. Amend Mode & branch reuse to `/context` and `/plan`           | `—`        | `pnpm validate:strict && pnpm format:check`                                  | `done` |
| `02`  | [`02-turborepo-shared-packages-rule.md`](./02-turborepo-shared-packages-rule.md) | Add lazy-loaded `monorepo-turborepo.md` rule, graph links & routing tests | `01`       | `node --test scripts/tests/context-resolver.test.ts && pnpm validate:strict` | `done` |
| `03`  | [`03-anti-sugarcoating-test-review.md`](./03-anti-sugarcoating-test-review.md)   | Enforce spec-first, failure-sensitivity probes & `/review` Test Integrity | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`   | `done` |

## 4. Risks & Blockers

- Every edited `SKILL.md` must remain ≤ 120 lines (`skill-integrity.ts` validator).
- Adding `.rules/typescript/common/monorepo-turborepo.md` requires synchronized updates to `.principles/*.md` (frontmatter + Cross-References), `.agents/architect-agent/AGENT.md`, and `.rules/typescript/common/README.md` to satisfy `pnpm validate:strict`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/011-context-reuse-turborepo-and-test-rigor`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, tests)
- [x] Ready to open PR from `feat/011-context-reuse-turborepo-and-test-rigor` into `main`
