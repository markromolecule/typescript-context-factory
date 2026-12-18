---
title: "Root Agent Instructions & Link Validation"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/009-context-workflow-guardrails-and-factory-sync"
base_commit: "692e61f"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, guardrails, validation]
---

# Phase 01: Root Agent Instructions & Link Validation

## Objective

- Create single-source root `AGENTS.md` plus thin `CLAUDE.md` pointer enforcing the 3-tier intent-gating policy, and validate their relative Markdown links inside `validate.ts`.

## Prerequisites

- None (first phase).
- Active branch must match `feat/009-context-workflow-guardrails-and-factory-sync` before editing files.

## Scope & Files

- **In Scope:**
  - `AGENTS.md` — Canonical root instructions enforcing the 3-tier intent-gating policy (Q&A read-only / mandatory `/context` for non-trivial changes / explicit-only trivial or bypass escape hatch) and workflow pointers.
  - `CLAUDE.md` — Thin Claude Code entrypoint importing `@AGENTS.md` (zero duplicated prose).
  - `scripts/lib/validators/index-integrity.ts` — Add relative Markdown link check for existing root agent instruction files (`AGENTS.md`, `CLAUDE.md`).
  - `scripts/tests/index-integrity.test.ts` — Unit test verifying valid and broken relative links in root instruction files.
- **Out of Scope:**
  - Skill sync placeholder rewriting (`scripts/lib/utils/markdown-links.ts`) and `.skills/` edits (Phase 02).
  - `docs/guide/submodule-setup.md` and `README.md` updates (Phase 03).
- **Applicable Rules & Principles:** [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md)

## Tasks

- [x] 01.1 — Author lean root `AGENTS.md` covering the 3-tier intent gate, `main`-branch protection, `/context → /plan → /execute → /ship` workflow pointers, and key repo verification commands.
- [x] 01.2 — Author thin root `CLAUDE.md` (`@AGENTS.md`) pointing to `AGENTS.md` with zero duplicated rules.
- [x] 01.3 — Add `checkRootAgentInstructionLinks()` in `scripts/lib/validators/index-integrity.ts` (called from `validateIndexGraph`) to validate relative Markdown links in `AGENTS.md` and `CLAUDE.md` when present on disk.
- [x] 01.4 — Add unit tests in `scripts/tests/index-integrity.test.ts` covering passing links and failing broken links in root instruction files.

## Verification

- **Checks:** `pnpm typecheck && node --test scripts/tests/index-integrity.test.ts && pnpm validate:strict`
- **Test Cases:** Valid relative links in `AGENTS.md`/`CLAUDE.md` pass; broken relative link in either root instruction file produces a failing finding under root `README.md` validation.

## Risks & Rollback

- Keep `AGENTS.md` concise (< 80 lines) so it never approaches client rule token caps; rollback is simply removing the 2 root files and the helper call in `index-integrity.ts`.
