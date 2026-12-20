---
title: "Deep SRP Refactoring of Oversized Scripts"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
status: done
created: "2026-12-20"
tags: [task, phase, refactor]
---

# Phase 01: Deep SRP Refactoring of Oversized Scripts

## Objective

- Decompose oversized `scripts/` modules along genuine Single Responsibility boundaries while preserving every public export and behavioral contract.

## Prerequisites

- `CONTEXT.md` is `status: ready`; `ADR-0012` and `ADR-0013` are `accepted`.
- Active branch must match `feat/013-factory-hardening-and-ts-standards` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/gates/` — extract `git-hygiene.ts`, `pre-plan-gate.ts`, `pre-execute-gate.ts`, `pre-ship-gate.ts`, keeping `workflow-gates.ts` as shared types/formatter/barrel.
  - `scripts/lib/validators/` — split `index-integrity.ts` (`context-map-integrity.ts`, `readme-link-integrity.ts`), split `cross-references.ts` (`principle-rule-links.ts`, `agent-skill-links.ts`), and extract `document-validators.ts` from `scripts/lib/loaders/context-loader.ts`.
  - `scripts/lib/utils/` — extract `portable-link-rewriter.ts` from `markdown-links.ts` (re-exported for compatibility).
  - `scripts/lib/routing/` — extract `rule-loader.ts` from `context-resolver.ts`.
  - `scripts/lib/sync/skill-sync.ts` & `scripts/lib/staleness.ts` — extract testable domain logic out of `scripts/sync-skills.ts` and `scripts/check-staleness.ts`.
- **Out of Scope:**
  - Behavioral changes to rules, agents, docs, or archival (handled in Phases 02–05).
- **Applicable Rules & Principles:** [`pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md), [`module-and-imports.md`](../../../rules/typescript/common/module-and-imports.md), [`type-safety.md`](../../../rules/typescript/common/type-safety.md), [`single-responsibility.md`](../../../principles/single-responsibility.md), [`kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 01.1 — Split `workflow-gates.ts` into cohesive gate + git-hygiene modules with unchanged public exports.
- [x] 01.2 — Split `index-integrity.ts`, `cross-references.ts`, and `context-loader.ts` along validation domain boundaries.
- [x] 01.3 — Split `markdown-links.ts` (extraction vs. portable rewriting) and `context-resolver.ts` (loading vs. matching/formatting).
- [x] 01.4 — Extract pure reusable modules from `sync-skills.ts` (`lib/sync/skill-sync.ts`) and `check-staleness.ts` (`lib/staleness.ts`).

## Verification

- **Checks:** `pnpm typecheck && pnpm test`
- **Test Cases:** All existing unit tests pass untouched; zero broken imports, zero circular dependencies, and CLI help/dry-run smoke checks pass.

## Risks & Rollback

- Relative import depth changes in extracted helpers could break Node native-TS `.ts` extension resolution; mitigate by running `pnpm typecheck` and `pnpm test` immediately after each module group.
