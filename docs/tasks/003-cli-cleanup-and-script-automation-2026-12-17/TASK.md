---
title: "CLI (app/) Cleanup & Script-Based CI/Cron Automation"
type: task
task_id: "003"
status: done # draft | approved | in-progress | done
created: "2026-12-17"
context_brief: "../../context/cli-cleanup-and-script-automation-2026-12-17/CONTEXT.md"
target_branch: "main"
task_branch: "refactor/003-cli-cleanup-and-script-automation"
base_commit: "3697c64"
tags: [task, scripts, ci, cron, cleanup]
---

# 003: CLI (`app/`) Cleanup & Script-Based CI/Cron Automation

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/cli-cleanup-and-script-automation-2026-12-17/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0003`](../../adr/ADR-0003-scripts-automation-and-cli-removal.md)
- **Governing Rules & Principles:** [`pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`kiss.md`](../../../.principles/kiss.md), [`single-responsibility.md`](../../../.principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                            |
| ------------- | ------------------------------------------------ |
| Target Branch | `main`                                           |
| Task Branch   | `refactor/003-cli-cleanup-and-script-automation` |
| Base Commit   | `3697c64`                                        |

## 3. Phases

| Phase | File                                                                                       | Goal                                                                                         | Depends On | Verification                                                                                                                         | Status |
| ----- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `01`  | [`01-migrate-validators-and-scripts.md`](./01-migrate-validators-and-scripts.md)           | Migrate validators + add `validate.ts`, `sync-skills.ts`, `check-staleness.ts` in `scripts/` | `—`        | `pnpm typecheck && pnpm validate && pnpm check:staleness && pnpm sync-skills -- --dry-run`                                           | `done` |
| `02`  | [`02-remove-app-cli-and-populate-sources.md`](./02-remove-app-cli-and-populate-sources.md) | Delete `app/` + `dist/` and populate canonical `sources` on all 8 `.principles/*.md` files   | `01`       | `test ! -d app && test ! -d dist && pnpm typecheck && pnpm validate:strict && pnpm format:check`                                     | `done` |
| `03`  | [`03-ci-daily-cron-and-release-workflows.md`](./03-ci-daily-cron-and-release-workflows.md) | Update `ci.yml` & `release.yml` for zero-build strict checks and add `daily-maintenance.yml` | `02`       | `pnpm format:check && pnpm typecheck && pnpm validate:strict && pnpm check:staleness`                                                | `done` |
| `04`  | [`04-docs-rules-skills-and-eval-cleanup.md`](./04-docs-rules-skills-and-eval-cleanup.md)   | Reconcile all stale `app/`/`ctx`/`tcf`/`build` references across docs, rules, skills & evals | `01`–`03`  | `pnpm typecheck && pnpm format:check && pnpm validate:strict && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run` | `done` |

## 4. Risks & Blockers

- Native Node TS execution requires erasable TypeScript syntax (`erasableSyntaxOnly: true`, explicit `.ts` relative imports, `import type` for type-only imports) and Node ≥ 22.18 / 24 (`package.json` `engines.node`).
- `scripts/validate.ts` and `scripts/sync-skills.ts` must resolve `factoryRoot` from `import.meta.dirname` / `import.meta.url` (not `dist/`) so running from a downstream host repo via `.context-factory/scripts/sync-skills.ts` works reliably.
- Phase 04 edits to `.skills/engineering/ui-ux/SKILL.md` must preserve its ≤ 120-line budget and valid relative links.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`refactor/003-cli-cleanup-and-script-automation`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, `pnpm validate:strict`, `pnpm check:staleness`)
- [x] Ready to open PR from `refactor/003-cli-cleanup-and-script-automation` into `main`
