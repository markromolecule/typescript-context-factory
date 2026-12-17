---
title: "Update CI, Add Daily Maintenance Cron & Sync Release Workflow"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "refactor/003-cli-cleanup-and-script-automation"
base_commit: "3697c64"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, ci, github-actions, cron]
---

# Phase 03: Update CI, Add Daily Maintenance Cron & Sync Release Workflow

## Objective

- Align GitHub Actions workflows with zero-build strict validation (`pnpm validate:strict`), add `.github/workflows/daily-maintenance.yml` for automated daily integrity + staleness checks, and update `release.yml` to package `scripts/` instead of `dist/`.

## Prerequisites

- Phase 02 completed (`app/` and `dist/` removed, `pnpm validate:strict` passing 100%).
- Active branch must match `refactor/003-cli-cleanup-and-script-automation` before editing files.

## Scope & Files

- **In Scope:**
  - `.github/workflows/ci.yml` — replace `build` job with `typecheck` (Node `[22, 24]`, no `pnpm build`); switch `validate-context` job to `pnpm validate:strict` and include `pnpm check:staleness` (or verify staleness on PRs too if appropriate — keep push/PR focused on `format:check`, `typecheck`, `validate:strict`); update `ci-gate` needs/labels.
  - `.github/workflows/daily-maintenance.yml` — new workflow triggered on daily `schedule` (`cron: "0 2 * * *"`) + `workflow_dispatch`, minimal `contents: read` permissions, concurrency guard, running `pnpm format:check`, `pnpm typecheck`, `pnpm validate:strict`, and `pnpm check:staleness` (fails workflow on drift/staleness to notify via GitHub Actions).
  - `.github/workflows/release.yml` — drop `pnpm build` step, switch verification to `pnpm validate:strict`, and package `scripts`, `schemas`, `.principles`, `.rules`, `.agents`, `.skills`, `.templates`, `package.json`, and `README.md` (no `dist`).
- **Out of Scope:**
  - Auto-opening GitHub Issues from cron failures (explicitly excluded in `CONTEXT.md` Non-Goals).
  - Modifying `.github/workflows/pr-checks.yml` or `.github/workflows/security.yml` unless broken by `app/` removal (inspect `security.yml` to confirm `codeql` with `build-mode: none` still works cleanly on `scripts/`).
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `03.1` — Update `.github/workflows/ci.yml` to remove `pnpm build`, rename `build` job to `typecheck` across Node `[22, 24]`, switch `validate-context` to `pnpm validate:strict`, and align `ci-gate` checks.
- [x] `03.2` — Create `.github/workflows/daily-maintenance.yml` with daily cron (`0 2 * * *`), `workflow_dispatch`, least-privilege `permissions: { contents: read }`, `./.github/actions/setup`, and steps for `pnpm format:check`, `pnpm typecheck`, `pnpm validate:strict`, and `pnpm check:staleness`.
- [x] `03.3` — Update `.github/workflows/release.yml` to verify via `pnpm format:check`, `pnpm typecheck`, and `pnpm validate:strict`, drop `pnpm build`, and tar `scripts` instead of `dist`.
- [x] `03.4` — Verify `.github/actions/setup/action.yml` default Node version (`22` resolves to latest 22.x ≥ 22.18) and `.github/workflows/security.yml` compatibility with `scripts/**/*.ts`.

## Verification

- **Checks:** `pnpm format:check && pnpm typecheck && pnpm validate:strict && pnpm check:staleness`
- **Test Cases:** Validate every `.github/workflows/*.yml` parses as valid YAML (`node -e` with `yaml` package); confirm no workflow references `pnpm build` or `dist`; verify `release.yml` tarball command includes `scripts` and excludes `dist`.

## Risks & Rollback

- GitHub Actions `setup-node` with `node-version: 22` pulls latest Node 22.x (which enables native type stripping by default since 22.18.0); verify no `--experimental-strip-types` flag is needed or handle cleanly. Rollback via `git checkout -- .github/workflows/ && rm -f .github/workflows/daily-maintenance.yml`.
