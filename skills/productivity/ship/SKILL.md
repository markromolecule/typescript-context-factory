---
name: ship
description: Run zero-script agent-driven shipping via native git and gh CLI—update host-first docs, verify local checks & Conventional Commits, open/update a PR from templates/PR.md, watch & iterate on CI/CD and PR reviews (<= 3 cycles), and stop cleanly at Merge-Ready (/ship, [SHIP]).
compatibility: Requires templates/PR.md, templates/FEATURE-DOC.md, rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/references/pr-workflow.md
tags: [ship, pr, ci-cd, docs, git, delivery, conventional-commits]
---

# Document, Ship & Verify PR to Merge-Ready

Drive zero-script, end-to-end branch shipping via native `git` and `gh` CLI: sync host-first docs, verify local checks and Conventional Commits, open/update a structured PR from [`templates/PR.md`](../../../templates/PR.md), watch and iterate on CI/CD & PR reviews, and hand off a verified **Merge-Ready** PR.

## Agent Role Ownership

- **Primary Owner:** [`pr-agent`](../../../agents/pr-agent/AGENT.md) (PR authoring, `git`/`gh` delivery, CI/CD watch & bounded fix loop, review-comment triage, base-branch sync, Merge-Ready gate).
- **Collaborators:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (post-`review` handoff, complex CI/review code fixes, API contract accuracy), [`pm-agent`](../../../agents/pm-agent/AGENT.md) (verifies docs and PR summary align with `CONTEXT.md` goals and scope).
- **Specialist Consultant (lazy-loaded only if touched):** [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD workflow failures, env/secrets hygiene, deploy & rollback readiness).
- **Workflow Playbook:** [`references/pr-workflow.md`](./references/pr-workflow.md) (complete `git`/`gh` commands, triage matrix, base-drift rules, and circuit-breakers).

## Procedure

### 1. Document New Endpoints & Feature Surfaces (Host-First)

Inspect `git diff <base_commit>...HEAD` for added or modified HTTP/RPC endpoints, CLI commands, schemas, configuration, or user-facing workflows:

- **Host-first rule ([`api-documentation.md`](../../../rules/typescript/api/api-documentation.md)):** Register added/modified HTTP endpoints in the project's **OpenAPI 3.1 (Scalar/Swagger)** spec and update existing host docs (`docs/api/`, `docs/features/`, `README.md`) in place.
- **Template fallback:** If no host doc exists for a new public surface, create a lean doc from [`templates/FEATURE-DOC.md`](../../../templates/FEATURE-DOC.md) (`docs/api/<domain>/<resource>.md` or `docs/features/<feature>.md`). Skip new feature docs for purely internal refactors.
- **Factory-only maintenance (conditional — run ONLY when editing `typescript-context-factory` itself):** Run `node scripts/sync-indexes.ts` when rules, principles, agents, skills, templates, ADRs, or guides change, and archive the shipped context via `node scripts/archive-context.ts --context <CONTEXT.md> --status shipped`. Never require or add custom scripts in consumer host repos.

### 2. Local Preflight & Hygiene Gate (Iteration 0)

Before committing or pushing, verify every check exits `0`:

- **Branch & diff hygiene:** Verify `git symbolic-ref --quiet --short HEAD` matches `task_branch` (never `main`/`master`); inspect `git status --short` and `git diff --stat` to confirm **zero** secrets (`.env`, API keys, tokens), debug logs, stray temp files, or unrelated edits.
- **Factory-only pre-ship gate (conditional):** When inside `typescript-context-factory`, run `node scripts/check-gates.ts --gate pre-ship --task <TASK.md>`.
- **Host check discovery (zero scripts):** Discover and run the repo's declared checks from `package.json` and `.github/workflows/*.yml` (typecheck, lint/format, affected tests, build/validators).
- Mark `TASK.md` `status: done` and check off completed verification gates.

### 3. Audit Commits, Push & Open/Update PR (`templates/PR.md`)

Follow [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`branching.md`](../plan/references/branching.md), and [`references/pr-workflow.md`](./references/pr-workflow.md):

- Stage only task-related files and create atomic Conventional Commit(s) (`feat:`, `fix:`, `docs:`, etc.; imperative lowercase ≤ 72 chars, no trailing period).
- Audit `git log --format=%s <base_commit>..HEAD` before pushing; amend locally if any subject fails.
- **Authorization rule:** Approving `TASK.md` in `plan` pre-authorizes committing, pushing to `origin/<task_branch>`, opening/updating the PR, and running bounded CI/review fix commits (never auto-merging or pushing to `main`). When invoked standalone (`/ship`), confirm push/PR authorization first.
- Push via `git push -u origin <task_branch>` (never force-push, never `--no-verify`), then open (`gh pr create`) or update (`gh pr edit`) the PR using an explicit Conventional Commit `--title` and filled [`templates/PR.md`](../../../templates/PR.md) via `--body-file -` (use the copy-ready fallback in `references/pr-workflow.md` if `gh` is unavailable).

### 4. Watch CI/CD & PR Reviews — Bounded Fix Loop (≤ 3 Iterations)

Follow the triage matrix in [`references/pr-workflow.md`](./references/pr-workflow.md):

- Watch checks via `gh pr checks --watch` and inspect PR state via `gh pr view --json mergeStateStatus,reviewDecision,statusCheckRollup,reviews,comments`.
- **Code/lint/test failures & actionable review comments:** Pull logs (`gh run view <id> --log-failed`), reproduce & fix locally (never weaken tests/CI), push `fix(<scope>): ...`, reply with commit SHA on addressed comments, and re-watch (**max 3 fix iterations** total).
- **PR title/metadata failure:** Fix directly via `gh pr edit --title` / `--body-file -`.
- **Transient CI flake:** Allow at most **1** `gh run rerun <id> --failed` when logs confirm an infra flake.
- **Base branch drift:** If `BEHIND` with zero conflicts, sync cleanly via `git fetch origin <base> && git merge --no-edit origin/<base>`, re-verify locally, and push; on any conflict (`DIRTY`), run `git merge --abort` and escalate.
- **Circuit-breaker:** Halt and report a compact diagnostic brief after **3** failed fix iterations, **2** consecutive identical failures, or any unapproved architecture/product dispute.

### 5. Merge-Ready Handoff (Hard Stop — Never Auto-Merge)

- Refresh the PR's **Verification Matrix** and **Merge-Readiness Checklist** (`gh pr edit --body-file -`) once all required checks are green and actionable feedback is resolved.
- Report a concise Merge-Ready summary (branch, commit SHAs, docs updated, local + CI check verdict, iteration count, and PR URL) and **stop** for maintainer merge approval.

## Quality Gates

- Zero new custom scripts added; host-repo shipping uses native `git` and `gh` CLI exclusively.
- Host-first API/feature docs and affected `README.md` indexes are updated; zero secrets/stray files; `HEAD === task_branch !== main`.
- Every commit subject and PR title conforms to `rules/global/git-commit.md`; PR body uses `templates/PR.md`.
- Required GitHub Actions CI/CD checks pass (or circuit-breaker escalated cleanly), and PR stops at **Merge-Ready** without auto-merging.
- **No-Echo discipline:** Report only branch, commit SHAs, docs updated, local/CI verification status, iterations, and PR URL/fallback command.
