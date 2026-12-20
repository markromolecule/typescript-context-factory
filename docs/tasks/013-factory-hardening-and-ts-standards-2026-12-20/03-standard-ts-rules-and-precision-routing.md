---
title: "Standard TypeScript Rules, Bloat Trimming & Precision Context Routing"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
status: done
created: "2026-12-20"
tags: [task, phase, adr-0013, typescript-rules]
---

# Phase 03: Standard TypeScript Rules, Bloat Trimming & Precision Context Routing

## Objective

- Upgrade the unified TypeScript rule set (`ADR-0013`), trim bloated rules/templates, fix rule defects/tensions, and make `resolve-context.ts` route files and principles accurately.

## Prerequisites

- Phase 02 completed (automated graph sync operational).
- Active branch must match `feat/013-factory-hardening-and-ts-standards` before editing files.

## Scope & Files

- **In Scope:**
  - `rules/typescript/common/security-and-auth.md` (new), `rules/typescript/common/observability-and-logging.md` (new), `rules/typescript/ui/testing-ui.md` (new).
  - `rules/typescript/hooks/custom-hooks.md` (fix `use[A-Z]*.ts`/`use-*.ts` glob), `rules/typescript/common/project-structure.md` (scope strictly to frontend/UI globs), `rules/typescript/database/*.md` (add `**/packages/db/**/*.ts`, `**/db/**/*.ts`).
  - `rules/typescript/common/pragmatic-design.md` (fix `thisrules` typo, trim bloat ~201L → ~115L), `rules/typescript/common/error-handling.md` & `rules/typescript/database/prisma-orm.md` (align Result vs. typed thrown domain error consistency), `rules/typescript/common/type-safety.md` (clarify validated boundary casts & branded ID ergonomics).
  - `templates/DESIGN.md` — trim bloat (~229L → ~125L) while retaining all semantic token layers, typography, layout, motion, and anti-slop checks.
  - `scripts/lib/routing/context-resolver.ts` & `scripts/tests/context-resolver.test.ts` — return principles for directly matched domain rules (avoiding 8-principle blanket dump from `alwaysApply` rules unless `--all-principles` or no domain rules match).
  - `agents/{architect,devops,ui-ux}-agent/AGENT.md`, `skills/engineering/review/references/review-checklist.md`, `skills/engineering/test/SKILL.md` — register the 3 new standard TS rules, then run `pnpm sync:indexes`.
- **Out of Scope:**
  - Multi-framework stack packs or host `.context-factory.json` pack configs; `CONTEXT-MAP.md` archival (Phase 04).
- **Applicable Rules & Principles:** [`ADR-0013`](../../adr/ADR-0013-context-map-archival-and-scoped-routing.md), [`type-safety.md`](../../../rules/typescript/common/type-safety.md), [`runtime-validation.md`](../../../rules/typescript/common/runtime-validation.md), [`interface-segregation.md`](../../../principles/interface-segregation.md), [`kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 03.1 — Author the 3 lean standard TS rules (`security-and-auth.md`, `observability-and-logging.md`, `testing-ui.md`) and register them in `agents/` + `review-checklist.md` + `test/SKILL.md`.
- [x] 03.2 — Fix globs across `custom-hooks.md`, `project-structure.md`, and `database/*.md`; refine `pragmatic-design.md`, `error-handling.md`, `prisma-orm.md`, `type-safety.md`, and trim `templates/DESIGN.md`.
- [x] 03.3 — Refine `context-resolver.ts` principle scoping (and optional `--all-principles` flag), run `pnpm sync:indexes` to sync all `principles/*.md` & READMEs, and expand `context-resolver.test.ts` with regression assertions.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && node scripts/resolve-context.ts --files apps/api/src/server/routers/user.ts,packages/db/src/client.ts`
- **Test Cases:** `user.ts` does not match `custom-hooks.md` or `project-structure.md`; `packages/db/src/client.ts` matches DB rules + `db-agent`; single `.ts` file does not dump all 8 principles unnecessarily; `useAuth.ts` and `use-debounce.ts` still match `custom-hooks.md`.

## Risks & Rollback

- Tightening globs could miss valid hook or frontend files; verify against camelCase (`useAuth.ts`), kebab-case (`use-auth.ts`), `app/**/*.tsx`, `src/components/**/*.tsx`, and monorepo `apps/web/src/**` fixtures in unit tests.
