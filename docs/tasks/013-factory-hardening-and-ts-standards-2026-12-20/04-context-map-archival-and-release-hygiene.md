---
title: "Context Map Archival Lifecycle & Release Guide Packaging"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
status: done
created: "2026-12-20"
tags: [task, phase, adr-0013, lifecycle]
---

# Phase 04: Context Map Archival Lifecycle & Release Guide Packaging

## Objective

- Implement `status: shipped | archived` context archival into `docs/context/ARCHIVE.md` so `CONTEXT-MAP.md` stays ≤ 60 lines permanently, and include `docs/guide/` in `FACTORY_LAYOUT.releaseEntries`.

## Prerequisites

- Phase 01 completed (`context-map-integrity.ts` and `staleness.ts` modularized).
- Active branch must match `feat/013-factory-hardening-and-ts-standards` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/sync/context-archive.ts` & `scripts/archive-context.ts` (new, wired as `pnpm archive:context` in `package.json`) — moves shipped/archived `CONTEXT.md` rows from `CONTEXT-MAP.md` to `docs/context/ARCHIVE.md` and marks `status: shipped` (or `archived`).
  - `scripts/lib/validators/context-map-integrity.ts`, `scripts/lib/loaders/index-targets.ts`, `scripts/lib/staleness.ts` — validate `CONTEXT-MAP.md` + `ARCHIVE.md` combined coverage (every `CONTEXT.md` in exactly one of active/archive; accepted ADRs linked) and treat `shipped`/`archived` as terminal non-stale states.
  - `templates/CONTEXT.md` — document `shipped | archived` lifecycle values.
  - `docs/context/ARCHIVE.md` (new), `docs/context/CONTEXT-MAP.md`, `docs/context/README.md`, and the 12 previously shipped `docs/context/*/CONTEXT.md` files — archive features `001`..`012` cleanly and refresh stale `Key Codebase Pointers`.
  - `scripts/lib/config/layout.ts` — include `docs/guide` in `releaseEntries` so release tarballs ship working guides.
  - `scripts/tests/` — add unit tests for archival script, combined active+archive validation, and release entry verification.
- **Out of Scope:**
  - Host bootstrap and skill workflow updates (Phase 05).
- **Applicable Rules & Principles:** [`ADR-0013`](../../adr/ADR-0013-context-map-archival-and-scoped-routing.md), [`type-safety.md`](../../../rules/typescript/common/type-safety.md), [`single-responsibility.md`](../../../principles/single-responsibility.md), [`kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 04.1 — Build `scripts/lib/sync/context-archive.ts` and `scripts/archive-context.ts` (`--context <path> [--status shipped|archived] [--dry-run]`), plus `package.json` script entry.
- [x] 04.2 — Update `context-map-integrity.ts`, `index-targets.ts`, `staleness.ts`, and `templates/CONTEXT.md` to support `CONTEXT-MAP.md` + `ARCHIVE.md` active/archive validation.
- [x] 04.3 — Run archival on the 12 previously shipped contexts (`001`..`012`), refresh `CONTEXT-MAP.md` pointers, add `docs/guide` to `FACTORY_LAYOUT.releaseEntries`, and add unit tests.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm check:staleness`
- **Test Cases:** Archiving moves a row cleanly from `CONTEXT-MAP.md` to `ARCHIVE.md` idempotently; duplicate presence in both files or missing from both fails `context-map-integrity`; `CONTEXT-MAP.md` line count drops well below 60 lines.

## Risks & Rollback

- Archived contexts still link `contextMap: ../CONTEXT-MAP.md`; ensure `checkPrePlanGate` and `context-map-integrity.ts` handle archived links without breaking existing `pre-plan` gate tests.
