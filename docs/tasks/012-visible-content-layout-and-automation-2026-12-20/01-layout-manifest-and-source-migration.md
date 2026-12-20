---
title: "Typed Layout Manifest & Visible Source Migration"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/012-visible-content-layout-and-automation"
base_commit: "f6365a62dd87711dc81a3478871e5eded32ae100"
status: done
created: "2026-12-20"
tags: [task, phase, layout]
---

# Phase 01: Typed Layout Manifest & Visible Source Migration

## Objective

- Move authored ecosystem roots to visible top-level directories and route path consumers through the accepted typed layout manifest.

## Prerequisites

- None; execute on `feat/012-visible-content-layout-and-automation`.

## Scope & Files

- **In Scope:**
  - `.agents/` → `agents/`, `.evals/` → `evals/`, `.principles/` → `principles/`, `.rules/` → `rules/`, `.skills/` → `skills/`, `.templates/` → `templates/`.
  - `scripts/lib/config/layout.ts` and path consumers in `scripts/lib/`, `scripts/sync-skills.ts`, and release packaging.
  - `package.json`, `.github/workflows/release.yml`, and repository documentation links and indexes affected by the moves.
  - Preserve generated Codex and Antigravity output at `.agents/skills/`.
- **Out of Scope:**
  - Index-sync command implementation, artifact scaffolding, Git hooks, context archival, and host initialization.
- **Applicable Rules & Principles:** [module and imports](../../../rules/typescript/common/module-and-imports.md), [runtime validation](../../../rules/typescript/common/runtime-validation.md), [type safety](../../../rules/typescript/common/type-safety.md), [KISS](../../../principles/kiss.md), [single responsibility](../../../principles/single-responsibility.md)

## Tasks

- [x] `01.01` — Define typed authored-root and generated-target paths in one layout module.
- [x] `01.02` — Move authored roots and update loaders, validators, routing, link rewriting, sync, and release packaging to consume the manifest.
- [x] `01.03` — Update references and indexes, preserving the generated `.agents/skills/` destinations.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` — passed (29 tests; 82 docs).
- **Test Cases:** Every discovery and sync target resolves after migration; rewritten links remain portable; the release archive includes all manifest roots and excludes generated client output.

## Risks & Rollback

- A missed path can orphan content or break host exports; use repository-wide link and strict index validation before accepting the phase.
