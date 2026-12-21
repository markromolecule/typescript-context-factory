---
title: "Refresh Root README, Update Guides & Sync All Indexes"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/016-ship-changelog-release-and-readme-fix"
base_commit: "6a97734"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, docs, readme, sync]
---

# Phase 03: Refresh Root `README.md`, Update Guides & Sync All Indexes

## Objective

- Refresh root `README.md` so it serves as an accurate, up-to-date GitHub homepage (fixing the remote submodule URL, highlighting `CHANGELOG.md` and opt-in release tagging, and linking `.github/AUTOMATION.md`), update `.github/README.md` links across guides/scripts README, sync all generated indexes, and pass full strict verification.

## Prerequisites

- Phase 02 (`02-github-automation-index-and-validators.md`) completed.
- Active branch must match `feat/016-ship-changelog-release-and-readme-fix` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md` — fix GitHub clone/submodule URL (`typescript-context-harness.git`), document `CHANGELOG.md` + two-mode `/ship` opt-in release tagging, link `CHANGELOG.md` and updated workflow summary.
  - `scripts/README.md`, `docs/guide/architecture-and-relationships.md`, `docs/guide/maintenance.md`, `docs/guide/workflow-guide.md`, `docs/guide/submodule-setup.md` — replace `.github/README.md` links with `.github/AUTOMATION.md`, document `CHANGELOG.md` + opt-in release tagging, and add `ADR-0016` pointer.
  - Auto-synced indexes via `node scripts/sync-indexes.ts` (`README.md`, `templates/README.md`, `agents/README.md`, `skills/README.md`, `skills/productivity/README.md`, `docs/adr/README.md`, `docs/tasks/README.md`, `.github/AUTOMATION.md`).
- **Out of Scope:**
  - Historical archived context/task records or superseded ADRs (preserve historical record).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 03.1 — Refresh root `README.md` (submodule URL, workflow & `CHANGELOG.md`/release overview).
- [x] 03.2 — Update `.github/README.md` links and workflow/ADR notes in `scripts/README.md` and `docs/guide/*.md`.
- [x] 03.3 — Run `node scripts/sync-indexes.ts`, `pnpm format`, and full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`).

## Verification

- **Checks:** `node scripts/sync-indexes.ts && pnpm format && pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Zero `.github/README.md` file in repo; zero broken links across all READMEs, `.github/AUTOMATION.md`, and `docs/guide/*.md`; `package-release` entries include `CHANGELOG.md`; `sync-skills --dry-run` exports updated `ship` cleanly.

## Risks & Rollback

- Any missed `.github/README.md` link is caught mechanically by `pnpm validate:strict`; rollback via `git checkout -- README.md scripts/README.md docs/guide/`.
