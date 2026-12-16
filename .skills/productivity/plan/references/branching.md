# Task Branching Workflow

Always isolate planning and implementation on a dedicated branch so `main` (or the current target branch) stays clean and unaffected.

## Branch Naming

Use Conventional Commit prefixes matching [`.rules/global/git-commit.md`](../../../../.rules/global/git-commit.md):

```text
<type>/<task#>-<feature-slug>
```

Examples: `feat/001-user-auth`, `fix/002-token-refresh`, `refactor/003-order-controller`.

## Procedure (When `plan` Starts)

1. **Check working tree:** Run `git status --short`. If uncommitted changes exist that are unrelated to this task, stop and ask the user whether to stash, commit, or abort.
2. **Record base metadata:** Capture the target branch (`git symbolic-ref --quiet --short HEAD`, typically `main`) and base SHA (`git rev-parse --short HEAD`). Stop on a detached HEAD.
3. **Create and switch to the task branch:**
   ```bash
   git checkout -b <type>/<task#>-<feature-slug>
   ```
   If the branch already exists, ask the user before reusing it or incrementing `<task#>`.
4. **Publish branch to GitHub (optional / on user approval):**
   ```bash
   git push -u origin <type>/<task#>-<feature-slug>
   ```
   Follow [`.rules/global/git-commit.md`](../../../../.rules/global/git-commit.md) — never force-push or push without authorization.
5. **Record in plan files:** Write `target_branch`, `task_branch`, and `base_commit` into `TASK.md` and every phase file (`01-<desc>.md`, etc.).

## Downstream Guard

Before `execute`, `test`, or `refactor` edits any file, verify:

```bash
git symbolic-ref --quiet --short HEAD
```

It must exactly match `task_branch` in `TASK.md`; stop immediately on a mismatch.
