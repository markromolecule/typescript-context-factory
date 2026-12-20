---
title: "Single-Source Agents, Deduplicated Indexes & Automated Graph Sync"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
status: done
created: "2026-12-20"
tags: [task, phase, adr-0012]
---

# Phase 02: Single-Source Agents, Deduplicated Indexes & Automated Graph Sync

## Objective

- Implement `ADR-0012`: collapse redundant agent prompt files into lean `AGENT.md` specs, remove `docs/guide/HOME.md`, eliminate duplicate README link sections, and automate rule↔principle graph syncing.

## Prerequisites

- Phase 01 completed and passing (`pnpm typecheck && pnpm test`).
- Active branch must match `feat/013-factory-hardening-and-ts-standards` before editing files.

## Scope & Files

- **In Scope:**
  - `agents/*/AGENT.md` & removal of `agents/*/prompts/` (10 files) — fold essential delegation/operating notes concisely into `AGENT.md` (≤ 80 lines each).
  - `scripts/lib/validators/agent-integrity.ts`, `scripts/lib/scaffolding.ts`, `scripts/tests/scaffolding.test.ts` — remove `prompts/` requirement and validate single-source `AGENT.md` integrity cleanly.
  - `docs/guide/HOME.md` (delete) & `docs/guide/README.md` — merge quickstart entry into `docs/guide/README.md` and update `scripts/lib/loaders/index-targets.ts`.
  - `scripts/lib/sync/graph-sync.ts` & `scripts/sync-indexes.ts` — derive `principles/*.md` frontmatter `appliesTo` + body rule cross-references from `rules/typescript/` frontmatter, and make marked README blocks the single link source (removing duplicate `Generated coverage links` vs. manual link tables across READMEs).
  - `scripts/tests/` — add unit tests for graph sync idempotency, single-source agent validation, and deduplicated index rendering.
- **Out of Scope:**
  - Adding/modifying TypeScript rule prose or routing globs (Phase 03) and context archival (Phase 04).
- **Applicable Rules & Principles:** [`ADR-0012`](../../adr/ADR-0012-single-source-agents-and-graph-sync.md), [`type-safety.md`](../../../rules/typescript/common/type-safety.md), [`single-responsibility.md`](../../../principles/single-responsibility.md), [`kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 02.1 — Consolidate all 5 `agents/*/AGENT.md` specs and delete `agents/*/prompts/` directories; update `agent-integrity.ts` and `scaffolding.ts`.
- [x] 02.2 — Merge `docs/guide/HOME.md` into `docs/guide/README.md`, delete `docs/guide/HOME.md`, and remove its reference from `index-targets.ts`.
- [x] 02.3 — Implement `scripts/lib/sync/graph-sync.ts` to sync `principles/*.md` `appliesTo` + body links from `rules/typescript/` frontmatter, and wire it into `scripts/sync-indexes.ts` (and `pnpm new`).
- [x] 02.4 — Deduplicate all directory `README.md` files so each index has one clean marked link section (no duplicate hand-authored table + coverage bullet list) and add unit tests.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm sync:indexes -- --dry-run`
- **Test Cases:** Graph sync adds/removes principle `appliesTo` + body links accurately and is idempotent; `agent-integrity` passes without `prompts/` and catches broken links; `scaffolding` creates single-source agent without `prompts/`.

## Risks & Rollback

- Rewriting `principles/*.md` YAML frontmatter must preserve comments/field order cleanly and keep Ajv schema validation green; test on isolated temp fixtures before running across repo.
