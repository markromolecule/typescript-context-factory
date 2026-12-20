---
title: "Marked README Index Sync"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/012-visible-content-layout-and-automation"
base_commit: "f6365a62dd87711dc81a3478871e5eded32ae100"
status: done
created: "2026-12-20"
tags: [task, phase, indexes]
---

# Phase 02: Marked README Index Sync

## Objective

- Add deterministic index sync that owns only explicit generated sections and preserves all surrounding prose.

## Prerequisites

- Phase `01` completed; active branch must match `feat/012-visible-content-layout-and-automation`.

## Scope & Files

- **In Scope:**
  - New `scripts/sync-indexes.ts` and focused helpers under `scripts/lib/`.
  - Marked generated link sections in root, collection, and category README indexes.
  - `scripts/README.md`, package scripts, and index validation integration.
- **Out of Scope:**
  - Rewriting whole README files or generating human-authored descriptions and relationship prose.
- **Applicable Rules & Principles:** [pragmatic design](../../../rules/typescript/common/pragmatic-design.md), [runtime validation](../../../rules/typescript/common/runtime-validation.md), [type safety](../../../rules/typescript/common/type-safety.md), [KISS](../../../principles/kiss.md), [single responsibility](../../../principles/single-responsibility.md)

## Tasks

- [x] `02.01` — Define marker parsing and deterministic discovered-link rendering from the layout manifest.
- [x] `02.02` — Update marked sections only and fail clearly when a required marker pair is absent or malformed.
- [x] `02.03` — Add `pnpm sync:indexes` and confirm strict validation accepts the generated indexes.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Repeated sync is stable; file additions/removals update marked lists; unmarked prose stays byte-for-byte unchanged; malformed or missing markers fail safely.

## Risks & Rollback

- Incorrect marker placement could remove authored content; keep generation confined to marker interiors and fail closed on malformed blocks.
