# Task Branching Workflow

Always isolate planning and implementation on a dedicated branch so `main` (or the current target branch) stays clean and unaffected.

## Branch Naming

Use Conventional Commit prefixes matching [`.rules/global/git-commit.md`](../../../../.rules/global/git-commit.md):

```text
<type>/<task#>-<feature-slug>
```

Examples: `feat/001-user-auth`, `fix/002-token-refresh`, `refactor/003-order-controller`.

## Mode Selection (New Branch vs. Reuse Active Branch)

Determine the branch mode before creating or switching branches:

| Current `HEAD` State                                                       | Action                                                                                                                                                                       |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Base branch** (`main` / `master` / `develop`)                            | **New Branch Mode:** Capture `target_branch` + `base_commit`, increment `<task#>`, and run `git checkout -b <type>/<task#>-<feature-slug>`.                                  |
| **Unmerged active `task_branch`** matching `CONTEXT.md` in `CONTEXT-MAP`   | **Amend / Re-plan Mode:** Stay on `task_branch`; preserve original `target_branch`, `base_commit`, `<task#>` folder, and `done` phases; revise/append remaining phases.      |
| **Unmerged feature branch**, user explicitly wants a _separate new task_   | **Stop & warn:** Do not nest a new feature branch off an active feature branch. Confirm switching to the fresh base branch first (or explicitly confirm stacked branch).     |
| **Already-merged / stale feature branch** (identical to or merged in base) | **Stop & warn:** Do not branch off the stale feature branch; branch cleanly from fresh `origin/<target_branch>` (e.g., `git checkout -b <type>/<task#>-<slug> origin/main`). |

## Procedure (When `plan` Starts)

1. **Check working tree:** Run `git status --short`. If uncommitted changes exist that are unrelated to this task's `docs/context/` or `docs/adr/` files, stop and ask the user whether to stash, commit, or abort.
2. **Check active branch & mode:** Run `git symbolic-ref --quiet --short HEAD` (stop on detached HEAD) and apply the Mode Selection table above.
3. **Reuse or create the task branch:**
   - **Amend / Re-plan Mode:** Verify `HEAD === task_branch` from `TASK.md`; keep `target_branch` and `base_commit` unchanged.
   - **New Branch Mode:** Capture `target_branch` and `base_commit` (`git rev-parse --short HEAD`), then run:
     ```bash
     git checkout -b <type>/<task#>-<feature-slug>
     ```
     If the branch already exists, ask the user before reusing it or incrementing `<task#>`.
4. **Publish branch to GitHub (optional / on user approval):**
   ```bash
   git push -u origin <type>/<task#>-<feature-slug>
   ```
   Follow [`.rules/global/git-commit.md`](../../../../.rules/global/git-commit.md) — never force-push or push without authorization.
5. **Record in plan files:** Write (or preserve in Amend Mode) `target_branch`, `task_branch`, and `base_commit` in `TASK.md` and every phase file (`01-<desc>.md`, etc.).

## Downstream Guard

Before `execute`, `test`, or `refactor` edits any file, verify:

```bash
git symbolic-ref --quiet --short HEAD
```

It must exactly match `task_branch` in `TASK.md`; stop immediately on a mismatch.
