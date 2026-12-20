---
title: "Artifact Scaffolding Command"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/012-visible-content-layout-and-automation"
base_commit: "f6365a62dd87711dc81a3478871e5eded32ae100"
status: done
created: "2026-12-20"
tags: [task, phase, scaffolding]
---

# Phase 03: Artifact Scaffolding Command

## Objective

- Add `new` scaffolding for skills, rules, agents, principles, and ADRs, with required companions and index registration.

## Prerequisites

- Phase `02` completed; active branch must match `feat/012-visible-content-layout-and-automation`.

## Scope & Files

- **In Scope:**
  - A `scripts/new.ts` entrypoint, package command, and templates needed for the five accepted artifact types.
  - Schema-compatible frontmatter, skill `agents/openai.yaml`, agent prompt companions, and supported index registration.
  - Safe path/name validation and refusal to overwrite existing targets.
- **Out of Scope:**
  - Generators for context archives, host initialization, arbitrary file types, or production application code.
- **Applicable Rules & Principles:** [naming conventions](../../../rules/global/naming-conventions.md), [runtime validation](../../../rules/typescript/common/runtime-validation.md), [error handling](../../../rules/typescript/common/error-handling.md), [type safety](../../../rules/typescript/common/type-safety.md), [KISS](../../../principles/kiss.md), [open/closed](../../../principles/open-closed.md)

## Tasks

- [x] `03.01` — Define typed artifact kinds, required paths, and template inputs from existing schemas and templates.
- [x] `03.02` — Scaffold each kind atomically and reject invalid names, path traversal, and existing files.
- [x] `03.03` — Register new artifacts through marked index sync and document supported command usage.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` — passed (35 tests; 82 docs).
- **Test Cases:** Each supported kind produces valid required files; collisions and invalid paths leave the tree unchanged; generated indexes remain complete.

## Risks & Rollback

- Partial scaffolds can leave invalid repository state; create required files safely and report failures without overwriting or silently skipping companions.
