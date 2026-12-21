---
name: ship
description: Run zero-script agent-driven shipping via native git and gh CLI—document changes in CHANGELOG.md ([Unreleased]), update host-first docs, verify local checks & Conventional Commits, open/update a PR from templates/PR.md, watch CI/CD & PR reviews (<= 3 cycles), and handle opt-in gated Git release tags (/ship, [SHIP]).
compatibility: Requires templates/PR.md, templates/CHANGELOG.md, templates/FEATURE-DOC.md, rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/references/pr-workflow.md
tags:
  [
    ship,
    pr,
    ci-cd,
    docs,
    changelog,
    release,
    git,
    delivery,
    conventional-commits,
  ]
---

# Document, Ship & Verify PR to Merge-Ready

Drive zero-script, end-to-end branch shipping via native `git` and `gh` CLI: document user-facing changes in `CHANGELOG.md` (`[Unreleased]`), sync host-first docs, verify local checks and Conventional Commits, open/update a structured PR from [`templates/PR.md`](../../../templates/PR.md), watch and iterate on CI/CD & PR reviews, and hand off a verified **Merge-Ready** PR—with **opt-in only** Git release tagging.

## Agent Role Ownership

- **Primary Owner:** [`pr-agent`](../../../agents/pr-agent/AGENT.md) (PR authoring, `CHANGELOG.md` updates, `git`/`gh` delivery, CI/CD watch & bounded fix loop, review-comment triage, base-branch sync, Merge-Ready gate, opt-in release tagging).
- **Collaborators:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (post-`review` handoff, complex CI/review code fixes, API contract accuracy), [`pm-agent`](../../../agents/pm-agent/AGENT.md) (verifies changelog, docs, and PR summary align with `CONTEXT.md` goals and scope).
- **Specialist Consultant (lazy-loaded only if touched):** [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD workflow failures, release pipelines, env/secrets hygiene, deploy & rollback readiness).
- **Workflow Playbook:** [`references/pr-workflow.md`](./references/pr-workflow.md) (complete `git`/`gh` commands, changelog rules, opt-in release tag flow, triage matrix, base-drift rules, and circuit-breakers).

## Two Shipping Modes (Strict Release Safety)

- **Default Mode — Feature / Fix PR (`/ship`):** Documents user-facing changes in `CHANGELOG.md` under `## [Unreleased]`, opens/verifies the PR, and stops at **Merge-Ready**. **NEVER create or push a `vX.Y.Z` Git release tag during normal PR shipping** so tag-triggered release/deploy pipelines never fire prematurely.
- **Opt-In Mode — Release Tag Cut (`/ship release vX.Y.Z`):** Runs **only** when explicitly requested by the user (typically on clean `main` after PRs merge). Promotes `## [Unreleased]` → `## [X.Y.Z] - YYYY-MM-DD`, syncs `package.json` version (if present), creates an annotated tag (`git tag -a vX.Y.Z`), and **pauses (`⏸`) for explicit confirmation before `git push origin vX.Y.Z`**.

## Procedure (Default PR Mode)

### 1. Document Changes in `CHANGELOG.md` & Host-First Docs

Inspect `git diff <base_commit>...HEAD` for user-visible features, fixes, breaking changes, HTTP/RPC endpoints, CLI commands, schemas, or workflows:

- **`CHANGELOG.md` contract (mandatory on every user-facing PR):** Update repo-root `CHANGELOG.md` under `## [Unreleased]` (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`) with crisp, user-readable bullets. If `CHANGELOG.md` does not exist yet, scaffold it from [`templates/CHANGELOG.md`](../../../templates/CHANGELOG.md). Skip only for pure formatting/typo-only chores; **never** cut a version header or Git tag here.
- **Host-first API & feature docs ([`api-documentation.md`](../../../rules/typescript/api/api-documentation.md)):** Register added/modified HTTP endpoints in the project's **OpenAPI 3.1 (Scalar/Swagger)** spec and update existing host docs (`docs/api/`, `docs/features/`, `README.md`) in place. If no host doc exists for a new public surface, scaffold from [`templates/FEATURE-DOC.md`](../../../templates/FEATURE-DOC.md).
- **Factory-only maintenance (conditional — run ONLY inside `typescript-context-factory`):** Run `node scripts/sync-indexes.ts` when rules, principles, agents, skills, templates, ADRs, or guides change, and archive the shipped context via `node scripts/archive-context.ts --context <CONTEXT.md> --status shipped`. Never add custom scripts to consumer host repos.

### 2. Local Preflight & Hygiene Gate (Iteration 0)

Before committing or pushing, verify every check exits `0`:

- **Branch & diff hygiene:** Verify `git symbolic-ref --quiet --short HEAD` matches `task_branch` (never `main`/`master`); inspect `git status --short` and `git diff --stat` to confirm **zero** secrets (`.env`, API keys, tokens), debug logs, stray temp files, or unrelated edits.
- **Factory-only pre-ship gate (conditional):** Inside `typescript-context-factory`, run `node scripts/check-gates.ts --gate pre-ship --task <TASK.md>`.
- **Host check discovery (zero scripts):** Discover and run declared checks from `package.json` and `.github/workflows/*.yml` (typecheck, lint/format, affected tests, build/validators).
- Mark `TASK.md` `status: done` and check off completed verification gates.

### 3. Finalize Docs Commit, Audit Phase Commits, Push & Open Grouped PR (`templates/PR.md`)

Follow [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`branching.md`](../plan/references/branching.md), and [`references/pr-workflow.md`](./references/pr-workflow.md):

- **Preserve per-phase commits (`ADR-0017`):** Phases `01..N` are already committed atomically by `execute`. Stage **only** remaining ship-stage files (`CHANGELOG.md`, host-first docs, synced indexes/archive, updated `TASK.md` SHAs & `status: done`—never unrelated local edits) and create one final `docs(...)` or `chore(ship): ...` commit only if files changed.
- Audit **every** commit in `git log --format=%s <base_commit>..HEAD` before pushing; fix any non-conforming subject locally.
- **Authorization rule:** Confirm push/PR authorization at the Pre-PR Review Gate (or when invoked standalone via `/ship`), unless explicit full auto-ship was authorized at `TASK.md` approval (never auto-merging, pushing to `main`, or pushing release tags).
- Push all grouped commits via `git push -u origin <task_branch>` (never force-push, never `--no-verify`), then open (`gh pr create`) or update (`gh pr edit`) **one grouped PR** with an explicit Conventional Commit `--title` and filled [`templates/PR.md`](../../../templates/PR.md) (including the **Phase Commits** table from `git log --reverse --format="%h %s" <base_commit>..HEAD`) via `--body-file -`.

### 4. Watch CI/CD & PR Reviews — Bounded Fix Loop (≤ 3 Iterations)

Follow the triage matrix in [`references/pr-workflow.md`](./references/pr-workflow.md):

- Watch checks via `gh pr checks --watch` and inspect PR state via `gh pr view --json mergeStateStatus,reviewDecision,statusCheckRollup,reviews,comments`.
- **Code/lint/test failures & actionable review comments:** Pull logs (`gh run view <id> --log-failed`), reproduce & fix locally (never weaken tests/CI), push `fix(<scope>): ...`, reply with commit SHA on addressed comments, and re-watch (**max 3 fix iterations** total).
- **PR title/metadata failure:** Fix directly via `gh pr edit --title` / `--body-file -`. **Transient CI flake:** Allow at most **1** `gh run rerun <id> --failed`.
- **Base branch drift:** Sync clean `BEHIND` via `git fetch origin <base> && git merge --no-edit origin/<base>`, re-verify, and push; on conflict (`DIRTY`), run `git merge --abort` and escalate.
- **Circuit-breaker:** Halt after **3** failed fix iterations, **2** consecutive identical failures, or any unapproved architecture/product dispute.

### 5. Merge-Ready Handoff (Hard Stop — Never Auto-Merge or Auto-Tag)

- Refresh the PR's **Verification Matrix** and **Merge-Readiness Checklist** (`gh pr edit --body-file -`) once all required checks are green and actionable feedback is resolved.
- Report a concise Merge-Ready summary (branch, commit SHAs, `CHANGELOG.md` + docs updated, local + CI check verdict, iteration count, PR URL) and **stop** for maintainer merge approval.

### 6. Opt-In Release Tagging (`/ship release vX.Y.Z` — Explicit User Request Only)

When the user explicitly requests cutting a release tag (never auto-chained after a PR): follow Section 6 of [`references/pr-workflow.md`](./references/pr-workflow.md) — verify clean target branch & SemVer tag, promote `CHANGELOG.md` `[Unreleased]` → `[X.Y.Z] - YYYY-MM-DD`, sync `package.json` version (if present), commit `chore(release): prepare vX.Y.Z`, create annotated `git tag -a vX.Y.Z -m "Release vX.Y.Z"`, and **stop (`⏸`) for explicit user confirmation before `git push origin vX.Y.Z`**.

## Quality Gates

- Zero new custom scripts added; host-repo shipping uses native `git` and `gh` CLI exclusively.
- `CHANGELOG.md` (`## [Unreleased]`), host-first API/feature docs, and affected `README.md` indexes are updated; zero secrets/stray files; `HEAD === task_branch !== main`.
- Zero Git release tags created or pushed automatically during normal PR shipping; opt-in release tag pushes always require explicit `⏸` confirmation.
- Every commit subject and PR title conforms to `rules/global/git-commit.md`; PR body uses `templates/PR.md`; PR stops at **Merge-Ready** without auto-merging.
- **No-Echo discipline:** Report only branch, commit SHAs, docs/`CHANGELOG.md` updated, local/CI verification status, iterations, and PR URL/fallback command.
