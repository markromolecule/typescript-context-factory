---
name: monorepo-turborepo
description: Standardize Turborepo monorepo shared packages (packages/*) consumed by apps/* with strict one-way dependency graphs, public package exports, and cache-safe pipelines.
scope: Turborepo workspace layouts, shared internal packages under packages/*, app package manifests, and turbo.json build/test pipelines.
appliesTo:
  [
    "turbo.json",
    "pnpm-workspace.yaml",
    "**/packages/**/*",
    "**/apps/*/package.json",
  ]
layers: ["monorepo", "common", "build"]
principles:
  [
    ".principles/single-responsibility.md",
    ".principles/dependency-inversion.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
    ".principles/kiss.md",
  ]
alwaysApply: false
---

# Turborepo Monorepo & Shared `@packages` Standard

Structure multi-app TypeScript repositories with a clear separation between deployable `apps/*` and reusable internal `packages/*` so every application can safely consume shared contracts, primitives, and tooling without tight coupling or cache invalidation hazards.

## Workspace Topology (`apps/*` vs. `packages/*`)

- **`apps/*` (Deployable Applications):** Thin composition roots (`apps/web`, `apps/api`, `apps/admin`, `apps/worker`, `apps/mobile`) that wire routing, environment config, and app-specific features. Applications must **never** import from sibling `apps/*`.
- **`packages/*` (Shared Internal Packages):** Scoped workspace packages consumed via `workspace:*` and the host's package scope (e.g., `@repo/*` or `@<org>/*`) across three clear tiers:

| Tier                         | Example Packages                                                          | Responsibility & Runtime Constraints                                                                          |
| ---------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Runtime-Agnostic Core**    | `packages/shared`, `packages/contracts`                                   | Validation schemas (Zod/Valibot), DTOs, domain types, error codes, pure utils — **zero** Node/DB/DOM/UI deps. |
| **Environment-Scoped**       | `packages/ui`, `packages/db`, `packages/auth`, `packages/api-client`      | Shared UI primitives, Prisma/Kysely client & schema, auth helpers, typed API clients isolated by runtime.     |
| **Tooling & Config Presets** | `packages/config`, `packages/typescript-config`, `packages/eslint-config` | Shared `tsconfig.json`, lint, and test presets consumed via devDependencies.                                  |

## Dependency Direction & Runtime Isolation

- Enforce a strict one-way DAG: `apps/*` → `packages/*`, and higher-level `packages/*` → foundational `packages/*` (zero circular package dependencies).
- Keep `packages/shared` (or `packages/contracts`) strictly runtime-agnostic so browser, server, edge, and worker apps can all rely on the same source-of-truth schemas and types.
- Never import server-only or database packages (`packages/db`) into browser/UI packages (`packages/ui`) or client bundles; share data shapes through `packages/shared` / `packages/contracts` instead.

## Public Package Exports & Import Hygiene

- Declare explicit public entry points in each package's `package.json` `"exports"` (and `"types"` / subpath exports where needed).
- Always import shared code by workspace package name (e.g., `import { CreateOrderSchema } from "@repo/shared"`), never via upward relative paths across workspace boundaries (`../../packages/shared/src/...`) or deep internal file paths bypassing `"exports"`.
- Match the host repository's internal package compilation mode—either Turborepo Just-in-Time (JIT) TypeScript source exports or compiled `dist/` exports—without mixing conventions inconsistently inside the same workspace.

## Promotion Discipline (Shared vs. App-Private)

- Place cross-app contracts (API request/response schemas, DTOs, domain identifiers, error codes) in `packages/shared` (or `packages/contracts`) from day one.
- Keep app-specific business logic, pages, and local components inside `apps/<app>/src/`; promote utilities or UI components into `packages/*` once shared by 2+ applications or explicitly designated as platform primitives.

## Turborepo Pipeline & Cache Hygiene (`turbo.json`)

- Declare topological task dependencies (`"dependsOn": ["^build"]` for builds/typechecks that consume compiled packages) and explicit `"outputs"` so Turborepo caching stays deterministic.
- Explicitly list every runtime/build environment variable read by a task in `"env"` (or `"passThroughEnv"` for non-cache-affecting secrets) so cached builds never silently serve stale environment values.
- Scope local verification and CI runs to affected workspaces with Turborepo filters (e.g., `turbo run typecheck test --filter=...[origin/main]`) rather than rebuilding untouched apps.

## Governing Principles

- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Partition monorepo packages into clear runtime-agnostic, environment-scoped, and tooling tiers with one cohesive ownership boundary per package.
- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Depend on runtime-agnostic shared contracts (`packages/shared`) rather than coupling apps to sibling apps or leaking server/database implementations into UI packages.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Restrict cross-workspace imports to explicit `package.json` `"exports"` entry points rather than reaching into internal package paths.
- [Keep It Simple, Stupid (KISS)](../../../.principles/kiss.md) — Promote utilities and UI primitives into `packages/*` when shared across 2+ apps (or as explicit contracts/primitives) without premature package fragmentation.
