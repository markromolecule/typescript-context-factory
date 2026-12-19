---
title: "Turborepo Shared @packages Standard & Context Routing"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/011-context-reuse-turborepo-and-test-rigor"
base_commit: "0333226"
status: done # planned | in-progress | done
created: "2026-12-20"
tags: [task, phase, monorepo, turborepo]
---

# Phase 02: Turborepo Shared `@packages` Standard & Context Routing

## Objective

- Add a lazy-loaded, first-class `.rules/typescript/common/monorepo-turborepo.md` standard governing Turborepo `packages/*` shared code consumed by `apps/*`, wire all required graph cross-references, and verify deterministic `resolve-context.ts` routing via unit tests.

## Prerequisites

- Phase `01` completed (`status: done`).
- Active branch must match `feat/011-context-reuse-turborepo-and-test-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `.rules/typescript/common/monorepo-turborepo.md` — New lazy-loaded rule (`alwaysApply: false`, `layers: ["monorepo", "common", "build"]`, `appliesTo: ["turbo.json", "pnpm-workspace.yaml", "**/packages/**/*", "**/apps/*/package.json"]`) covering workspace protocol & `@<scope>/*` naming, 3-tier package taxonomy (`packages/shared`/`contracts`, environment-scoped `packages/ui`/`db`/`auth`/`api-client`, tooling `packages/config`), strict one-way DAG & server/UI isolation, explicit `package.json` `"exports"`, YAGNI promotion rule, and `turbo.json` pipeline/cache/filter hygiene.
  - `.rules/typescript/common/README.md` — Index `monorepo-turborepo.md`.
  - `.rules/typescript/common/project-structure.md` & `.rules/typescript/api/module-architecture.md` — Cross-link inline Turborepo bullets to `monorepo-turborepo.md`.
  - `.agents/architect-agent/AGENT.md` — Add `.rules/typescript/common/monorepo-turborepo.md` to `rules:` frontmatter for 100% agent coverage.
  - `.principles/single-responsibility.md`, `.principles/dependency-inversion.md`, `.principles/law-of-demeter-tell-dont-ask.md`, `.principles/kiss.md` — Add bidirectional `appliesTo` frontmatter and `Cross-References` links for `monorepo-turborepo.md`.
  - `scripts/tests/context-resolver.test.ts` — Add tests verifying `turbo.json`, `pnpm-workspace.yaml`, `packages/shared/src/...`, `apps/web/package.json`, and `--layers monorepo` load `monorepo-turborepo.md`, while single-app `src/index.ts` does **not** load it.
- **Out of Scope:**
  - Bundling starter Turborepo templates, `tsconfig`/`eslint` preset packages, or modifying `schemas/typescript-rule.schema.json`.
- **Applicable Rules & Principles:** [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/dependency-inversion.md`](../../../.principles/dependency-inversion.md), [`.principles/law-of-demeter-tell-dont-ask.md`](../../../.principles/law-of-demeter-tell-dont-ask.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `02.1` — Create `.rules/typescript/common/monorepo-turborepo.md` conforming to `schemas/typescript-rule.schema.json`.
- [x] `02.2` — Wire bidirectional links in `.principles/{single-responsibility,dependency-inversion,law-of-demeter-tell-dont-ask,kiss}.md`, `.agents/architect-agent/AGENT.md`, `.rules/typescript/common/README.md`, `project-structure.md`, and `module-architecture.md`.
- [x] `02.3` — Add positive and negative (single-app non-loading) Turborepo routing tests in `scripts/tests/context-resolver.test.ts`.

## Verification

- **Checks:** `node --test scripts/tests/context-resolver.test.ts && pnpm validate:strict && pnpm typecheck`
- **Test Cases:** `resolve-context.ts` matches `monorepo-turborepo.md` for `turbo.json`, `pnpm-workspace.yaml`, `packages/shared/src/schemas/order.ts`, `apps/web/package.json`, and `--layers monorepo`, and excludes it for single-app `src/index.ts` (even with `includeAlways: true`).

## Risks & Rollback

- Missing a bidirectional link in any `.principles/*.md` body or frontmatter causes `pnpm validate:strict` to fail; verified immediately by running `pnpm validate:strict`. Rollback by removing `.rules/typescript/common/monorepo-turborepo.md` and reverting linked files.
