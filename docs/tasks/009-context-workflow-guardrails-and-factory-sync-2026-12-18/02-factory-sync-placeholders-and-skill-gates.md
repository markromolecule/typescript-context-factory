---
title: "Factory Sync Placeholder Substitution & Mandatory Skill Gates"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/009-context-workflow-guardrails-and-factory-sync"
base_commit: "692e61f"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, sync, skills, gates]
---

# Phase 02: Factory Sync Placeholder Substitution & Mandatory Skill Gates

## Objective

- Resolve `<factory>/` command placeholders automatically during `sync-skills.ts`, remove _"when available"_ hedging on factory scripts in workflow skills, and verify with unit and E2E tests.

## Prerequisites

- Phase `01` completed (`status: done`).
- Active branch must match `feat/009-context-workflow-guardrails-and-factory-sync` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/utils/markdown-links.ts` — Extract `resolveFactoryPathPrefix()` and rewrite `<factory>/` in prose segments (outside fenced code blocks) for submodule, in-repo, and global syncs.
  - `.skills/productivity/plan/SKILL.md` — Make `check-gates.ts --gate pre-plan` and `resolve-context.ts --files` mandatory.
  - `.skills/productivity/execute/SKILL.md` — Make `check-gates.ts --gate pre-execute` mandatory.
  - `.skills/engineering/review/SKILL.md` — Make `resolve-context.ts --diff` mandatory.
  - `.skills/productivity/ship/SKILL.md` — Make `check-gates.ts --gate pre-ship` mandatory (keep _"when available"_ only on host repo `pnpm validate:strict`).
  - `scripts/tests/markdown-links.test.ts` — Cover submodule, in-repo, and global `<factory>/` substitution, fenced-code-block preservation, and E2E zero-placeholder assertion.
- **Out of Scope:**
  - Host guide updates and README synchronization (Phase 03).
- **Applicable Rules & Principles:** [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md)

## Tasks

- [x] 02.1 — Add `resolveFactoryPathPrefix()` and `<factory>/` substitution in `scripts/lib/utils/markdown-links.ts` (reused by `rewriteFrontmatterCompatibility` and `rewriteLinksInSegment`).
- [x] 02.2 — Remove _"when available"_ hedging for factory scripts in `plan`, `execute`, `review`, and `ship` `SKILL.md` files (staying ≤ 120 lines each).
- [x] 02.3 — Expand `scripts/tests/markdown-links.test.ts` with submodule, in-repo, global, fenced-code-block, and E2E `sync-skills.ts` assertions.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/markdown-links.test.ts && pnpm validate:strict`
- **Test Cases:** Submodule `.context-factory/` prefix, in-repo empty prefix (`scripts/...`), global absolute prefix, untouched fenced code blocks, and zero `<factory>` placeholders in synced `execute/SKILL.md`.

## Risks & Rollback

- Regex must match `<factory>/` specifically outside fenced code blocks so documentation examples stay unchanged; rollback reverts only `markdown-links.ts`, the 4 skill lines, and test additions.
