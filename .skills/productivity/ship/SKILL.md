---
name: ship
description: Generate or update host-first API and feature documentation (e.g. POST /api/...), run final verification checks, create Conventional Commits, and push cleanly to the isolated origin/<task_branch> (/ship, [SHIP]).
compatibility: Requires .templates/FEATURE-DOC.md, .rules/global/git-commit.md, and .skills/productivity/plan/references/branching.md
tags: [ship, docs, git, delivery, conventional-commits]
---

# Document & Ship to Task Branch

Ensure every new public interface, API endpoint, and user-facing feature is accurately documented before committing and pushing cleanly to `origin/<task_branch>`.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (final verification gate, technical accuracy of API/contract docs, clean Git delivery).
- **Collaborator:** [`pm-agent`](../../../.agents/pm-agent/AGENT.md) (verifies shipped documentation aligns with `CONTEXT.md` goals, actors, and scope).
- **Specialist Consultants (lazy-loaded only if touched):** [`devops-agent`](../../../.agents/devops-agent/AGENT.md) (CI checks, env/secrets hygiene, deploy & rollback readiness).

## Procedure

### 1. Document New Endpoints & Feature Surfaces (Host-First)

Inspect `git diff <base_commit>...HEAD` for any added or modified HTTP/RPC endpoints (e.g., `POST /api/<feature>`), CLI commands, schemas, configuration, or user-facing workflows:

- **Host-first rule ([`api-documentation.md`](../../../.rules/typescript/api/api-documentation.md)):** Ensure every added or modified HTTP endpoint is registered in the project's **OpenAPI 3.1 (Scalar/Swagger)** spec AND update existing host docs (`docs/api/`, `docs/features/`, `README.md`) in place instead of creating duplicate doc trees.
- **Template fallback:** If no host doc exists for the added surface, create a lean doc from [`.templates/FEATURE-DOC.md`](../../../.templates/FEATURE-DOC.md):
  - HTTP/RPC endpoints → `docs/api/<domain>/<resource>.md` (plus link in `docs/api/README.md` alongside the live Scalar/Swagger UI URL; include auth/RBAC, behavior, error recovery, and runnable curl/TS examples).
  - Non-API features → `docs/features/<feature>.md` (purpose, entry points, config/env, verified edge cases).
- Skip creating a new doc file when the change is purely internal refactoring with zero public API, route, config, or behavioral change.

### 2. Final Verification & Hygiene Gate

Before staging any files, run and verify all checks pass with exit code `0`:

- Branch check: `git symbolic-ref --quiet --short HEAD` matches `task_branch` in `TASK.md` (and is **never** `main` / `master`).
- Quality checks: project typecheck, formatter/linter, affected tests, and repo validators (e.g., `pnpm typecheck`, `pnpm format:check`, `pnpm test`).
- Diff audit: run `git status --short` and `git diff --stat` to confirm **zero** secrets (`.env`, API keys, tokens), debug logs, stray temp files, or unrelated edits. Abort and report if any are found.
- Mark `TASK.md` `status: done` and check off completed approval/verification gates.

### 3. Commit & Push to `origin/<task_branch>`

Follow [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md) and [`branching.md`](../plan/references/branching.md):

- Stage only task-related files and create clean, atomic Conventional Commit(s) (`feat:`, `fix:`, `refactor:`, `docs:`, etc.) with imperative lowercase subjects (≤ 72 chars) explaining _why_.
- **Authorization rule:** Approving `TASK.md` in `plan` pre-authorizes committing and pushing to `origin/<task_branch>`. When invoked standalone (`/ship` outside an approved `TASK.md`), confirm push authorization with the user first.
- Push upstream: `git push -u origin <task_branch>`. **Never** force-push, use `--no-verify`, or push directly to `main`.

### 4. Report Ready-to-Review Summary

Present a concise final summary with:

- Branch name, commit SHA(s), and documentation file(s) created/updated.
- Exact verification commands run and their results.
- Ready-to-open PR command/link (`gh pr create` or draft PR URL if `gh` is available) referencing `CONTEXT.md`, accepted `ADR-NNNN`s, and `TASK.md`.

## Quality Gates

- All newly added or changed endpoints/features are accurately documented in both OpenAPI (Scalar/Swagger) and `docs/api/<domain>/<resource>.md` (or `.templates/FEATURE-DOC.md` fallback).
- Zero failing checks, zero secrets/stray files, and `HEAD === task_branch !== main`.
- Conventional Commits strictly followed; pushed cleanly to `origin/<task_branch>` without force-push or `--no-verify`.
