---
title: "Root-Agnostic Rule Globs & Inline Workspace Guidance"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/010-ts-rule-routing-and-awareness"
base_commit: "ed972cf"
status: done # planned | in-progress | done
created: "2026-12-19"
tags: [task, phase, rules, monorepo]
---

# Phase 01: Root-Agnostic Rule Globs & Inline Workspace Guidance

## Objective

- Make all `.rules/typescript/` `appliesTo` globs work seamlessly across both single-app (`src/...`) and Turborepo (`apps/*/src/...`, `packages/*/src/...`, `**/prisma/...`) layouts, and clarify workspace boundaries inline without creating new rule files.

## Prerequisites

- None.
- Active branch must match `feat/010-ts-rule-routing-and-awareness` before editing files.

## Scope & Files

- **In Scope:**
  - `.rules/typescript/api/{api-documentation,controllers-and-routes,data-access-via-api,dto-and-serialization,module-architecture,testing}.md` — prefix root-anchored `src/`, `pages/`, `docs/`, and `tests/` `appliesTo` globs with `**/`.
  - `.rules/typescript/database/{data-access-via-db,kysely-queries,prisma-orm,query-optimization-and-pagination,schema-db,testing-data-access-layer}.md` — prefix root-anchored `src/`, `prisma/`, and `tests/` `appliesTo` globs with `**/`.
  - `.rules/typescript/hooks/{custom-hooks,mutation-hooks,query-hooks,zustand-store}.md` — prefix root-anchored `src/` `appliesTo` globs with `**/`.
  - `.rules/typescript/common/project-structure.md` — prefix `src/` and `app/` globs with `**/`, and add a concise 3–4 bullet workspace/Turborepo boundary note inline.
  - `.rules/typescript/api/module-architecture.md` — add a concise 2–3 bullet workspace/Turborepo boundary note inline (per-app/package `src/` root, shared contracts in `packages/*`, no cross-app imports).
- **Out of Scope:**
  - `scripts/**`, `.skills/**`, `AGENTS.md`, `docs/guide/**`, and creating any new `.rules/` files or schema edits.
- **Applicable Rules & Principles:** [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/law-of-demeter-tell-dont-ask.md`](../../../.principles/law-of-demeter-tell-dont-ask.md)

## Tasks

- [x] 01.1 — Prefix root-anchored `appliesTo` patterns (`src/...`, `app/...`, `pages/...`, `prisma/...`, `tests/...`, `docs/api/...`) with `**/` across the 17 affected `.rules/typescript/` files.
- [x] 01.2 — Add a concise workspace/Turborepo boundary note (per-app/package `src/` root, shared contracts in `packages/*`, public entrypoints only, no cross-app imports) inline in `project-structure.md` and `module-architecture.md`.
- [x] 01.3 — Run `pnpm validate:strict` and `pnpm format:check` to confirm schema compliance and clean formatting.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check`
- **Test Cases:** All `.rules/typescript/` frontmatter passes `schemas/typescript-rule.schema.json`; zero root-anchored `src/` or `prisma/` globs remain in `.rules/typescript/`.

## Risks & Rollback

- Over-broad globs could accidentally pull unrelated layers into `resolve-context.ts`; keep exact segment names (`**/src/modules/**`, `**/prisma/**/*.prisma`, `**/src/**/hooks/**`) so precision matches existing behavior. Revert via `git checkout -- .rules/typescript/`.
