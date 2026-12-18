---
title: "Dynamic README Discovery & Index Integrity Validator"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/007-readme-cross-links-and-submodule-guides"
base_commit: "3164814"
status: done
created: "2026-12-18"
tags: [task, phase, scripts, validation]
---

# Phase 01: Dynamic README Discovery & Index Integrity Validator

## Objective

- Implement [`ADR-0007`](../../adr/ADR-0007-readme-index-graph-and-completeness-validation.md) in `scripts/lib/` so `README.md` files are excluded from principle/rule discovery, discovered dynamically across the repository, and validated for relative links and single-source directory completeness.

## Prerequisites

- None.
- Active branch must match `feat/007-readme-cross-links-and-submodule-guides` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/loaders/document-discovery.ts` — Exclude `README.md` in `listFlatMarkdownFiles`; replace hardcoded `INDEX_README_CANDIDATES` with dynamic repository-wide `README.md` discovery (ignoring `.git`, `node_modules`, `.evals/results`).
  - `scripts/lib/validators/index-integrity.ts` — New modular validator checking: (a) all relative Markdown links inside `README.md` files and `docs/guide/*.md`, (b) category-hub completeness (every child artifact/subdirectory indexed in its parent `README.md`), and (c) single-source `docs/` completeness (`docs/adr/README.md` → `ADR-*.md`, `docs/tasks/README.md` → `TASK.md`, `docs/context/README.md` → `CONTEXT-MAP.md` → `CONTEXT.md`).
  - `scripts/lib/loaders/context-loader.ts` — Wire `index-integrity.ts` into `validateContextRepository` (for `index` documents plus repository-level guide/completeness checks).
- **Out of Scope:**
  - Creating or editing Markdown `README.md` or `docs/guide/` content (Phases `02`–`03`).
  - Editing `.skills/` or `.evals/` (Phase `04`).
- **Applicable Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md)

## Tasks

- [x] `01.1` — Update `listFlatMarkdownFiles` in `scripts/lib/loaders/document-discovery.ts` to skip `README.md` so `.principles/README.md` and `.rules/global/README.md` are never parsed as principles or rules (also protects `scripts/check-staleness.ts`).
- [x] `01.2` — Replace hardcoded `INDEX_README_CANDIDATES` with recursive `listIndexReadmes` discovery (excluding `.git`, `node_modules`, and `.evals/results`).
- [x] `01.3` — Create `scripts/lib/validators/index-integrity.ts` enforcing relative Markdown link resolution for all `README.md` files and `docs/guide/*.md`, required category-hub `README.md` presence, child-artifact completeness, and `CONTEXT-MAP.md` → `CONTEXT.md` coverage.
- [x] `01.4` — Integrate `index-integrity.ts` into `scripts/lib/loaders/context-loader.ts` with clear, actionable `SchemaFinding` messages.

## Verification

- **Checks:** `pnpm typecheck && pnpm check:staleness && pnpm validate`
- **Test Cases:** TypeScript compiles cleanly with zero errors; `check-staleness.ts` reports 8 principles and 7 context briefs; `pnpm validate` accurately reports current missing READMEs/links (ready to turn green in Phases `02`–`03`).

## Risks & Rollback

- Avoid false positives on external URLs, `#anchors`, or code-block examples by reusing `extractRelativeMarkdownLinks` in `scripts/lib/utils/markdown-links.ts`; verify fenced code blocks are handled safely. Rollback via `git checkout -- scripts/`.
