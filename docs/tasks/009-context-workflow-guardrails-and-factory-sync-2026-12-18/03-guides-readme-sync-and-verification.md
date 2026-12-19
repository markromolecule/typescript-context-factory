---
title: "Host Setup Guide, README Index Sync & Full Verification"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/009-context-workflow-guardrails-and-factory-sync"
base_commit: "692e61f"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, docs, verification]
---

# Phase 03: Host Setup Guide, README Index Sync & Full Verification

## Objective

- Update host submodule documentation with the copy-ready 3-tier intent-gating snippet, synchronize affected `README.md` indexes, and pass the full verification suite.

## Prerequisites

- Phase `02` completed (`status: done`).
- Active branch must match `feat/009-context-workflow-guardrails-and-factory-sync` before editing files.

## Scope & Files

- **In Scope:**
  - `docs/guide/submodule-setup.md` — Update Section 4 host `AGENTS.md` / `CLAUDE.md` snippet with the 3-tier intent-gating policy and single-source pointer pattern.
  - `README.md` — Reference root `AGENTS.md` and `CLAUDE.md` for contributor/agent discoverability.
  - `scripts/README.md` — Index new `scripts/tests/index-integrity.test.ts`.
  - `docs/tasks/README.md` — Mark Task `009` status accurately.
- **Out of Scope:**
  - Creating `.templates/AGENTS.md` or multi-client `.rules/` exporters (explicit non-goals in `CONTEXT.md`).
- **Applicable Rules & Principles:** [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md), [`.principles/kiss.md`](../../../.principles/kiss.md)

## Tasks

- [x] 03.1 — Update `docs/guide/submodule-setup.md` with the copy-ready host `AGENTS.md` intent-gating snippet plus thin `CLAUDE.md` (`@AGENTS.md`) pointer.
- [x] 03.2 — Sync `README.md`, `scripts/README.md`, and `docs/tasks/README.md` so every new file is indexed with zero broken relative links.
- [x] 03.3 — Run full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`) and confirm exit code `0`.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** All unit/E2E tests pass, all 81+ context documents pass strict schema/index/link checks, and Prettier reports zero formatting diffs.

## Risks & Rollback

- Keep host snippet concise so teams can adopt it directly without bloating their root `AGENTS.md`; rollback reverts only Markdown doc edits.
