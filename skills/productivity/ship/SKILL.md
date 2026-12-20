---
name: ship
description: Generate or update host-first API and feature documentation, run final verification checks, audit Conventional Commit subjects, push cleanly to origin/<task_branch>, and open/update a Conventional Commit PR (/ship, [SHIP]).
compatibility: Requires templates/FEATURE-DOC.md, rules/global/git-commit.md, and skills/productivity/plan/references/branching.md
tags: [ship, docs, git, delivery, conventional-commits]
---

# Document & Ship to Task Branch

Ensure every new public interface, API endpoint, and user-facing feature is accurately documented before committing and pushing cleanly to `origin/<task_branch>`.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (final verification gate, technical accuracy of API/contract docs, clean Git delivery).
- **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (verifies shipped documentation aligns with `CONTEXT.md` goals, actors, and scope).
- **Specialist Consultants (lazy-loaded only if touched):** [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI checks, env/secrets hygiene, deploy & rollback readiness).

## Procedure

### 1. Document New Endpoints & Feature Surfaces (Host-First)

Inspect `git diff <base_commit>...HEAD` for any added or modified HTTP/RPC endpoints (e.g., `POST /api/<feature>`), CLI commands, schemas, configuration, or user-facing workflows:

- **Host-first rule ([`api-documentation.md`](../../../rules/typescript/api/api-documentation.md)):** Ensure every added or modified HTTP endpoint is registered in the project's **OpenAPI 3.1 (Scalar/Swagger)** spec AND update existing host docs (`docs/api/`, `docs/features/`, `README.md`) in place instead of creating duplicate doc trees.
- **Template fallback:** If no host doc exists for the added surface, create a lean doc from [`templates/FEATURE-DOC.md`](../../../templates/FEATURE-DOC.md):
  - HTTP/RPC endpoints → `docs/api/<domain>/<resource>.md` (plus link in `docs/api/README.md` alongside the live Scalar/Swagger UI URL; include auth/RBAC, behavior, error recovery, and runnable curl/TS examples).
  - Non-API features → `docs/features/<feature>.md` (purpose, entry points, config/env, verified edge cases).
- **Directory `README.md`, graph & context archival sync (run automatically):** Whenever rules, principles, agents, skills, templates, scripts, ADRs, or guides change, run `node <factory>/scripts/sync-indexes.ts` (when inside the factory) to keep `principles/` and `README.md` indexes synced; archive the shipped `CONTEXT.md` out of `CONTEXT-MAP.md` into `docs/context/ARCHIVE.md` via `node <factory>/scripts/archive-context.ts --context <CONTEXT.md> --status shipped`.
- Skip creating a new feature/API doc file when the change is purely internal refactoring with zero public API, route, config, directory-structure, or behavioral change.

### 2. Final Verification & Hygiene Gate

Before staging any files, run and verify all checks pass with exit code `0`:

- Branch & mechanical gate: verify `git symbolic-ref --quiet --short HEAD` matches `task_branch` (never `main`/`master`) and run `node <factory>/scripts/check-gates.ts --gate pre-ship --task <TASK.md>` before pushing.
- Quality checks: project typecheck, formatter/linter, affected tests, and repo validators (e.g., `pnpm typecheck`, `pnpm format:check`, `pnpm test`).
- Diff audit: run `git status --short` and `git diff --stat` to confirm **zero** secrets (`.env`, API keys, tokens), debug logs, stray temp files, or unrelated edits. Abort and report if any are found.
- Mark `TASK.md` `status: done` and check off completed approval/verification gates.

### 3. Commit, Audit Subjects & Push to `origin/<task_branch>`

Follow [`rules/global/git-commit.md`](../../../rules/global/git-commit.md) and [`branching.md`](../plan/references/branching.md) strictly:

- Stage only task-related files and create clean, atomic Conventional Commit(s) (`feat:`, `fix:`, `refactor:`, `docs:`, etc.) with imperative lowercase subjects (≤ 72 chars, no trailing period) explaining _why_.
- **Pre-push commit audit:** Run `git log --format=%s <base_commit>..HEAD` and verify **every** commit subject conforms to `rules/global/git-commit.md` before pushing. Amend/reword locally if any subject fails.
- **Authorization rule:** Approving `TASK.md` in `plan` pre-authorizes committing, pushing to `origin/<task_branch>`, and opening/updating the PR via `gh` (never auto-merging or pushing to `main`). When invoked standalone (`/ship` outside an approved `TASK.md`), confirm push/PR authorization with the user first.
- Push upstream: `git push -u origin <task_branch>`. **Never** force-push, use `--no-verify`, or push directly to `main`.

### 4. Open / Update Conventional Commit PR & Report Summary

- **PR title gate (mandatory):** Check repository PR workflows (e.g., `.github/workflows/pr-checks.yml`) and author an explicit PR title strictly matching `rules/global/git-commit.md` (`<type>(<optional-scope>): <imperative lowercase subject>`, ≤ 72 chars, no trailing period). Never rely on GitHub's auto-generated branch-name title on multi-commit branches.
- **Create or update PR via `gh`:** When authorized and `gh` is authenticated, open a ready-for-review PR via `gh pr create --base <target_branch> --title "<conventional title>" --body "..."` referencing `CONTEXT.md`, accepted `ADR-NNNN`s, and `TASK.md` (or update an existing branch PR's title via `gh pr edit --title`). Never auto-merge.
- **Fallback (when `gh` is unavailable/unauthenticated):** Output the exact validated Conventional Commit PR title **and** a copy-ready `gh pr create --base <target_branch> --title "..."` command—never provide only a bare `/pull/new/<branch>` link.
- Present a concise final summary with branch name, commit SHA(s), docs created/updated, verification commands/results, and the PR URL (plus PR check status if available).

## Quality Gates

- All newly added or changed endpoints/features are accurately documented in both OpenAPI (Scalar/Swagger) and `docs/api/<domain>/<resource>.md` (or `templates/FEATURE-DOC.md` fallback), and affected directory `README.md` indexes & cross-references are up to date.
- Zero failing checks, zero secrets/stray files, and `HEAD === task_branch !== main`.
- Every commit subject (`git log --format=%s <base_commit>..HEAD`) and the PR title strictly follow `rules/global/git-commit.md`; pushed cleanly to `origin/<task_branch>` without force-push or `--no-verify`.
- **No-Echo discipline:** Report only branch, commit SHA(s), docs updated, verification status, and PR URL/command.
