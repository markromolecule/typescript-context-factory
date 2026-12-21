# Zero-Script PR & CI Verification Workflow (`pr-agent`)

Drive PR creation, GitHub Actions CI/CD verification, PR review-comment triage, conflict-free base sync, and Merge-Ready handoff using **only native `git` and `gh` CLI**—adding zero custom scripts to consumer repositories.

```text
Iteration 0 (Preflight) ──► Push & Open/Update PR (templates/PR.md)
                                      │
                                      ▼
                     Watch CI & PR State (gh pr checks --watch)
                                      │
          ┌───────────────────────────┼───────────────────────────┐
          ▼                           ▼                           ▼
   All Checks Green            Failing Check / Review       Circuit-Breaker
   & Reviews Resolved          or Base Branch BEHIND        (3 tries / repeat /
          │                           │                      conflict / spec)
          ▼                           ▼                           │
  Update PR Matrix &          Triage → Fix Locally →              ▼
  STOP at Merge-Ready         Commit fix(...) & Push       Halt & Escalate
  (Never Auto-Merge)          ──► Re-watch (≤ 3 loops)     Diagnostic Brief
```

## 1. Iteration 0: Zero-Script Local Preflight & PR Authoring

1. **Discover checks from the host repo (zero wrapper scripts):** Inspect `package.json` (`scripts`: `typecheck`, `lint`, `format:check`, `test`, `build`, `validate*`) and `.github/workflows/*.yml` to run the exact checks CI enforces before pushing.
2. **Verify branch & diff hygiene:**
   - Confirm `git symbolic-ref --quiet --short HEAD` matches `task_branch` (never `main`/`master`).
   - Run `git status --short` and `git diff --stat` — abort if secrets (`.env`, keys, tokens), debug dumps, or unrelated files appear.
   - Audit every branch commit subject (`git log --format=%s <base_commit>..HEAD`) against [`rules/global/git-commit.md`](../../../../rules/global/git-commit.md); amend locally before pushing if any subject fails.
3. **Push & open/update PR from [`templates/PR.md`](../../../../templates/PR.md):**
   - Push cleanly: `git push -u origin <task_branch>` (never force-push, never `--no-verify`).
   - Verify `gh auth status`. Check for an existing PR via `gh pr view --json number,url,title`.
   - Author an explicit Conventional Commit PR title (`<type>(<optional-scope>): <imperative lowercase subject>`, ≤ 72 chars, no trailing period) and fill [`templates/PR.md`](../../../../templates/PR.md) via stdin (`--body-file -`) so zero temp files remain in the workspace:
     ```bash
     # New PR:
     gh pr create --base <target_branch> --title "<type>(<scope>): <subject>" --body-file - <<'EOF'
     <filled templates/PR.md body>
     EOF

     # Existing PR:
     gh pr edit --title "<type>(<scope>): <subject>" --body-file - <<'EOF'
     <updated templates/PR.md body>
     EOF
     ```
   - **Host PR template hint:** Host repos may copy [`templates/PR.md`](../../../../templates/PR.md) verbatim to `.github/pull_request_template.md` during setup/bootstrapping; do not silently modify unrelated `.github/` files during an unrelated feature PR.
   - **Fallback when `gh` is unavailable/unauthenticated:** Stop after `git push -u origin <task_branch>` and output the validated Conventional Commit PR title, the filled `templates/PR.md` body, and a copy-ready `gh pr create` command (never a bare `/pull/new/<branch>` URL alone).

## 2. Watch CI/CD & Inspect PR State

Run native `gh` CLI queries directly (no polling scripts or `sleep` loops):

```bash
# Wait for all CI/PR checks to settle (omit --fail-fast so parallel failures surface in 1 iteration)
gh pr checks --watch

# Inspect mergeability, branch drift, check rollup, and review decision
gh pr view --json number,url,state,mergeStateStatus,reviewDecision,statusCheckRollup,reviews,comments

# Fetch failing workflow logs directly when any check fails
gh run list --branch <task_branch> --limit 5
gh run view <run-id> --log-failed

# Inspect inline PR review comments (bots & human reviewers)
gh api repos/{owner}/{repo}/pulls/<number>/comments --jq '.[] | {id, path, line, user: .user.login, body}'
```

## 3. Iteration Triage & Remediation Matrix (Max 3 Iterations)

Classify every failure or feedback item before editing code:

| Signal / Condition                                | Agent Action                                                                                                                                      | Budget / Guardrail                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **CI code, test, lint, type, or build failure**   | Read `gh run view <run-id> --log-failed`, reproduce locally, fix root cause (never weaken tests/CI), re-verify locally, commit `fix(...)`, push.  | Counts as `+1` fix iteration (max **3** total).                                  |
| **PR title / metadata check failure**             | Fix in place via `gh pr edit --title "<conventional title>"` or `--body-file -`, then re-watch checks.                                            | No new commit needed; does not burn code-fix budget.                             |
| **Transient CI / infra flake** (runner/network)   | Confirm logs show zero code/test defects, then rerun failed jobs once via `gh run rerun <run-id> --failed`.                                       | Max **1** flake rerun per run; if rerun fails, treat as real defect or escalate. |
| **Actionable PR review comment** (bot or human)   | Concrete bug, lint, or rule violation within `CONTEXT.md` scope → fix locally, add regression test if bug, push `fix(...)`, reply citing SHA.     | Shares the **≤ 3** fix-iteration budget.                                         |
| **Design / product / disputed review comment**    | Do **not** guess or push speculative refactors; preserve the thread and escalate to the user with the comment and recommendation.                 | Immediate escalation (`⏸`).                                                      |
| **Base branch drift (`BEHIND`) — clean merge**    | Run `git fetch origin <target_branch> && git merge --no-edit origin/<target_branch>` (never rebase/force-push), re-run local checks, push, watch. | Allowed only when merge completes cleanly with zero conflicts.                   |
| **Merge conflict (`DIRTY` or conflict on merge)** | Run `git merge --abort` immediately so the working tree stays clean, then escalate to the user.                                                   | Immediate escalation (`⏸`); never guess conflict resolution silently.            |

Consult [`architect-agent`](../../../../agents/architect-agent/AGENT.md) for non-trivial code fixes and [`devops-agent`](../../../../agents/devops-agent/AGENT.md) lazily only if a CI workflow, secret, or deploy config fails.

## 4. Circuit-Breaker & Escalation Brief

**Stop iterating immediately** and hand a compact diagnostic brief to the user whenever:

1. **3 fix iterations** have run and required checks or actionable review items still fail.
2. The **exact same error** repeats across **2 consecutive iterations** (no progress).
3. Fixing requires weakening tests/CI checks, modifying unapproved architecture (`adr`), resolving merge conflicts, or overriding a reviewer's product/design question.

Include only: `PR URL`, `Iteration Count`, `Failing Check / Review Link`, `Key Log Excerpt`, `Fixes Attempted (SHAs)`, and `Root-Cause Hypothesis + Recommended Next Step`.

## 5. Merge-Ready Handoff (Hard Stop Gate)

Once all required CI/CD and PR checks pass, `mergeStateStatus` has no drift/conflicts, and actionable review comments are resolved:

1. Update the PR body's **Verification Matrix** and **Merge-Readiness Checklist** via `gh pr edit --body-file -` to reflect final passing CI checks and iteration count.
2. Report the concise Merge-Ready summary (branch, commit SHAs, docs updated, local + CI check status, PR URL) and **STOP**—wait for the user/maintainer to review and merge. **Never run `gh pr merge` automatically.**
