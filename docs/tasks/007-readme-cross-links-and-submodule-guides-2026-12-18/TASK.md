---
title: "Interconnected READMEs, Cross-Reference Validation & Submodule-First Guides"
type: task
task_id: "007"
status: done
created: "2026-12-18"
context_brief: "../../context/readme-cross-links-and-submodule-guides-2026-12-18/CONTEXT.md"
target_branch: "main"
task_branch: "feat/007-readme-cross-links-and-submodule-guides"
base_commit: "3164814"
tags: [task, docs, validation, submodule]
---

# 007: Interconnected READMEs, Cross-Reference Validation & Submodule-First Guides

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/readme-cross-links-and-submodule-guides-2026-12-18/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0007`](../../adr/ADR-0007-readme-index-graph-and-completeness-validation.md)
- **Governing Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md)

## 2. Branch Allocation

| Field         | Value                                              |
| ------------- | -------------------------------------------------- |
| Target Branch | `main`                                             |
| Task Branch   | `feat/007-readme-cross-links-and-submodule-guides` |
| Base Commit   | `3164814`                                          |

## 3. Phases

| Phase | File                                                                                             | Goal                                                                                      | Depends On | Verification                                                                          | Status |
| ----- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------- | ------ |
| `01`  | [`01-readme-discovery-and-index-validator.md`](./01-readme-discovery-and-index-validator.md)     | Dynamic README discovery, `README.md` exclusion & index/guide link/completeness validator | `—`        | `pnpm typecheck && pnpm check:staleness && pnpm validate`                             | `done` |
| `02`  | [`02-directory-readmes-and-cross-references.md`](./02-directory-readmes-and-cross-references.md) | Create missing category-hub `README.md`s & update all 8 non-root directory READMEs        | `01`       | `pnpm validate && pnpm check:staleness`                                               | `done` |
| `03`  | [`03-submodule-first-root-readme-and-guides.md`](./03-submodule-first-root-readme-and-guides.md) | Submodule-first root `README.md` & bite-sized `docs/guide/` documentation set             | `02`       | `pnpm validate:strict && pnpm check:staleness && pnpm format:check`                   | `done` |
| `04`  | [`04-workflow-hooks-evals-and-verification.md`](./04-workflow-hooks-evals-and-verification.md)   | Wire README maintenance hooks in `review`/`ship`, sync evals & full verification          | `03`       | `pnpm typecheck && pnpm validate:strict && pnpm check:staleness && pnpm format:check` | `done` |

## 4. Risks & Blockers

- Phase `01` introduces strict completeness findings that intentionally stay red under `--strict` until Phases `02`–`03` populate all missing/stale READMEs; run non-strict `pnpm validate` at the end of Phase `01` and `pnpm validate:strict` from Phase `03` onward.
- `SKILL.md` files must stay ≤ 120 lines (`MAX_SKILL_LINES` in `skill-integrity.ts`).

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/007-readme-cross-links-and-submodule-guides`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm validate:strict`, `pnpm check:staleness`, `pnpm format:check`)
- [x] Ready to open PR from `feat/007-readme-cross-links-and-submodule-guides` into `main`
