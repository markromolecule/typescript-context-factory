---
title: "Resolver --layers Support, Default Rule Summaries & Tests"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/010-ts-rule-routing-and-awareness"
base_commit: "ed972cf"
status: done # planned | in-progress | done
created: "2026-12-19"
tags: [task, phase, scripts, routing, testing]
---

# Phase 02: Resolver `--layers` Support, Default Rule Summaries & Tests

## Objective

- Extend `scripts/lib/routing/context-resolver.ts` and `scripts/resolve-context.ts` so agents can resolve TypeScript rules by `--layers <csv>` before files exist and receive compact 1-line `path — description` summaries by default.

## Prerequisites

- Phase 01 completed (`01-root-agnostic-rule-globs-and-workspace-guidance.md`).
- Active branch must match `feat/010-ts-rule-routing-and-awareness` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/routing/context-resolver.ts` — load rule `description`, `layers`, and TS domain folder name; support `layers?: readonly string[]` in `ResolveContextOptions`; validate layer tokens (accepting both TS domain names like `api`, `common`, `database`, `hooks`, `ui` and frontmatter `layers`, throwing a clear error with valid tokens on unknown names); include `ruleDescriptions` in `ResolvedContext` while preserving `rules: readonly string[]`; format compact text rules as `- <path> — <description>`.
  - `scripts/resolve-context.ts` — add `--layers <csv>` CLI option, update `HELP_TEXT`, and pass parsed layers to `resolveContextForFiles`.
  - `scripts/tests/context-resolver.test.ts` — add unit tests for Turborepo paths (`apps/web/...`, `apps/api/...`, `packages/db/...`), `--layers` resolution (domain shortcuts + granular layers + specialist triggering + `alwaysApply` + `--no-always`), unknown layer rejection, combined `files` + `layers` union, and `- <path> — <description>` compact formatting.
- **Out of Scope:**
  - `.rules/**`, `.skills/**`, `AGENTS.md`, `docs/guide/**`, and `scripts/lib/validators/**`.
- **Applicable Rules & Principles:** [`.rules/global/naming-conventions.md`](../../../.rules/global/naming-conventions.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.rules/typescript/common/async-discipline.md`](../../../.rules/typescript/common/async-discipline.md), [`.rules/typescript/common/runtime-validation.md`](../../../.rules/typescript/common/runtime-validation.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md)

## Tasks

- [x] 02.1 — Extend `LoadedRule`, `ResolveContextOptions`, `ResolvedContext`, `resolveContextForFiles`, and `formatResolvedContextCompact` in `scripts/lib/routing/context-resolver.ts` with data-driven domain + frontmatter layer matching, fail-fast unknown-layer validation, specialist routing, and default `- <path> — <description>` formatting.
- [x] 02.2 — Add `--layers <csv>` flag parsing and updated help examples in `scripts/resolve-context.ts`.
- [x] 02.3 — Add targeted unit tests in `scripts/tests/context-resolver.test.ts` covering Turborepo globs, `--layers` domain & granular matching, unknown-layer errors, combined `--files` + `--layers`, and compact description output.
- [x] 02.4 — Run `pnpm typecheck && pnpm test` and smoke-test `node scripts/resolve-context.ts --layers ui,api,database`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && node scripts/resolve-context.ts --layers ui,api,database`
- **Test Cases:** Turborepo paths (`apps/api/src/modules/orders/create-order.service.ts`, `packages/db/prisma/schema.prisma`, `apps/web/src/hooks/useAuth.ts`, `packages/ui/src/components/Button.tsx`) match expected rules & specialists; `--layers ui,api,database` resolves UI + API + DB + core rules + `ui-ux-agent`/`db-agent`; invalid layer throws listing valid values; compact output prints `- <path> — <description>`.

## Risks & Rollback

- Ensure `shouldIncludeAlways` includes `alwaysApply: true` TS rules when `--layers` is passed (unless `--no-always` is set), without breaking non-TS file-only queries like `.github/workflows/ci.yml`. Revert via `git checkout -- scripts/`.
