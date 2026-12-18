---
feature: ship-conventional-commits-and-pr-title
date: 2026-12-18
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Strict Conventional Commit & PR Title Enforcement in `ship`

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** PR #8 failed `amannn/action-semantic-pull-request@v6` because `ship` only pushed commits and printed a bare GitHub `/pull/new/<branch>` link; on multi-commit branches GitHub auto-generates the PR title from the branch name (`"Feat/005 ..."`), and neither `git-commit.md` nor `ship/SKILL.md` strictly enforced Conventional Commit PR titles or pre-push commit subject verification.
- **User Value:** Every PR shipped via `ship` passes semantic PR-title and Conventional Commit checks on the first try without manual renaming or CI re-runs.
- **Success Criteria:**
  - `.rules/global/git-commit.md` defines strict Conventional Commit rules for both commit messages and PR titles.
  - `.skills/productivity/ship/SKILL.md` (≤ 120 lines) verifies commit subjects against `git-commit.md` pre-push and enforces Conventional Commit PR titles on PR creation/handoff.
  - Aligned agent prompts (`architect-agent`, `pm-agent`), `plan/references/branching.md` (if touched), and `.evals/autonomous-delivery/eval.json` reflect the PR title contract.
  - `pnpm validate:strict`, `pnpm typecheck`, `pnpm format:check`, and `pnpm check:staleness` pass cleanly.

## 2. Actors, Ownership & Boundaries

| Actor / System    | Permissions / Authority                                        | Boundary Touched                                                 |
| ----------------- | -------------------------------------------------------------- | ---------------------------------------------------------------- |
| `architect-agent` | Primary owner of `ship`; enforces commits, push, and PR title  | `.skills/productivity/ship/SKILL.md`, `.agents/architect-agent/` |
| `devops-agent`    | Specialist consultant on CI PR checks (`pr-checks.yml`)        | `.github/workflows/pr-checks.yml`, `.skills/productivity/ship/`  |
| `pm-agent`        | Collaborator ensuring shipped PR summary aligns with `CONTEXT` | `.skills/productivity/ship/SKILL.md`                             |

## 3. Scope & Non-Goals

- **In Scope:**
  - Extend `.rules/global/git-commit.md` with a dedicated **Pull Request Titles** section (same 10 Conventional Commit types, optional lowercase scope, imperative lowercase subject, ≤ 72 chars, no trailing period, and explicit guard against GitHub's branch-derived multi-commit titles).
  - Harden `.skills/productivity/ship/SKILL.md` (≤ 120 lines) to:
    1. Run an explicit pre-push commit-subject audit (`git log --format=%s <base_commit>..HEAD`) against `git-commit.md` (amending locally before push if malformed).
    2. Inspect repo PR checks (e.g., `.github/workflows/pr-checks.yml`) and open/update the PR directly via `gh pr create --base <target_branch> --title "<type>(<optional-scope>): <imperative subject>" --body ...` (ready-for-review PR by default; `gh pr edit --title` if PR already exists) when `TASK.md` is approved and `gh` is authenticated; fall back to printing the exact copy-ready `gh pr create --title "..."` command + explicit PR title (never a bare `/pull/new/...` URL alone).
  - Sync `.skills/productivity/ship/agents/openai.yaml`, `.skills/productivity/plan/SKILL.md`, `.skills/productivity/context/references/handoff.md`, `.agents/architect-agent/` (`AGENT.md` + `prompts/`), and `.evals/autonomous-delivery/eval.json` (add PR-title & pre-push commit-subject assertion).
- **Non-Goals (Explicitly Excluded):**
  - Relaxing `.github/workflows/pr-checks.yml` (`amannn/action-semantic-pull-request@v6` stays strict).
  - Auto-merging PRs or pushing directly to `main`.
  - Creating a new standalone rule file or ADR (no hard-to-reverse architectural fork).

## 4. Key Scenarios & Recovery

| Scenario           | Trigger                                | Expected Outcome                                                    | Failure / Recovery                                     |
| ------------------ | -------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------ |
| Multi-commit ship  | `ship` runs with ≥ 2 atomic commits    | Validates all commit subjects + opens/outputs Conventional PR title | Never rely on GitHub's bare `/pull/new/` branch title  |
| `gh` unavailable   | `gh` CLI missing or unauthenticated    | Outputs exact `gh pr create --title "<type>: ..."` + copyable title | Explicit fallback instructions; zero broken PR titles  |
| Bad commit subject | Commit on `<base>..HEAD` violates rule | Caught during `ship` pre-push gate before `git push`                | Amend/reword locally before pushing (never force-push) |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                  | State      | Fact & Consequence                                                                                |
| -------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `.github/workflows/pr-checks.yml:19-43`      | `verified` | Enforces `amannn/action-semantic-pull-request@v6` on PR titles with 10 Conventional types.        |
| `.rules/global/git-commit.md:12,41-53`       | `verified` | Covers commit headers/bodies/safety only; omits Pull Request title compliance completely.         |
| `.skills/productivity/ship/SKILL.md:39-59`   | `verified` | Mentions Conventional Commits in prose, no pre-push subject check, and leaves PR title unguarded. |
| `.evals/autonomous-delivery/eval.json:58-62` | `verified` | Tests Conventional Commits + push only; has no assertion verifying PR title compliance.           |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** `None` (tightens existing `git-commit.md` & `ship` workflow contract; no hard-to-reverse architectural fork).

## 7. Open Unknowns & Blockers

None.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
