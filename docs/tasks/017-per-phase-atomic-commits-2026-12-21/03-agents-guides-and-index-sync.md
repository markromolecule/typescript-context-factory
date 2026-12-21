---
title: "Align Agents, Guides, Root README & Synced Indexes"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/017-per-phase-atomic-commits"
base_commit: "f7201a9"
status: planned # planned | in-progress | done
commit: ""
created: "2026-12-21"
tags: [task, phase, agents, docs, sync]
---

# Phase 03: Align Agents, Guides, Root `README.md` & Synced Indexes

## Objective

- Align `agents/architect-agent/AGENT.md`, `agents/pr-agent/AGENT.md`, `README.md`, `docs/guide/workflow-guide.md`, and synced README indexes with `ADR-0017` (per-phase atomic commits + default Pre-PR Review Gate + grouped PR) and pass full strict verification.

## Prerequisites

- Phase 02 (`02-workflow-skills-per-phase-commits.md`) completed and committed.
- Active branch must match `feat/017-per-phase-atomic-commits` before editing files.

## Scope & Files

- **In Scope:**
  - `agents/architect-agent/AGENT.md` — reflect per-phase atomic commits in `/execute`, focused `/test`/`/review` commits, and default `⏸` Pre-PR Review Gate before handing off to `pr-agent`.
  - `agents/pr-agent/AGENT.md` — reflect grouped PR authoring across per-phase commits with `Phase Commits` table.
  - `README.md` & `docs/guide/workflow-guide.md` — document per-phase commits and Pre-PR Review Gate in workflow overview.
  - Auto-synced indexes via `node scripts/sync-indexes.ts` (`agents/README.md`, `skills/README.md`, `skills/productivity/README.md`, `docs/adr/README.md`, `docs/tasks/README.md`).
- **Out of Scope:**
  - `docs/guide/architecture-and-relationships.md` (has an unrelated local user edit — do not modify or stage).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [ ] 03.1 — Update `agents/architect-agent/AGENT.md` and `agents/pr-agent/AGENT.md`.
- [ ] 03.2 — Update `README.md` and `docs/guide/workflow-guide.md`.
- [ ] 03.3 — Run `node scripts/sync-indexes.ts`, `pnpm format`, and full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`).

## Verification

- **Checks:** `node scripts/sync-indexes.ts && pnpm format && pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Zero schema/link/index/format findings; `sync-skills --dry-run` exports all updated skills cleanly; unrelated `docs/guide/architecture-and-relationships.md` edit remains completely untouched.

## Risks & Rollback

- Stage only Phase 03 files explicitly (`git add <files>`) so unrelated working-tree edits are never included; rollback via `git revert <phase-03-sha>`.
