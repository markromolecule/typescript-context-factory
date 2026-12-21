---
name: git-commit
description: Create focused, reviewable Conventional Commits and Conventional Commit Pull Request titles while shipping repository changes safely without modifying unrelated user work.
scope: Git commits, commit messages, Pull Request titles, git push, repository shipping, and change-set preparation.
appliesTo: []
layers: ["delivery"]
alwaysApply: false
---

# Git Commits

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for all git commit messages and Pull Request titles. Commit message generators in IDEs (e.g., Trae, Cursor, Windsurf) and automated agents must adhere strictly to these rules.

## Commit Message Format

```text
<type>(<optional-scope>): <imperative subject>

[optional body explaining motivation and context]

[optional footer(s) / BREAKING CHANGE]
```

## Commit Types

| Type       | Description                                                      |
| ---------- | ---------------------------------------------------------------- |
| `feat`     | A new feature, capability, or user-facing change                 |
| `fix`      | A bug fix or defect resolution                                   |
| `docs`     | Documentation changes only (e.g., README, inline docs, guides)   |
| `refactor` | Code refactoring that neither fixes a bug nor adds a feature     |
| `perf`     | Performance optimization and efficiency improvements             |
| `test`     | Adding, modifying, or refactoring test cases                     |
| `build`    | Build system, dependency updates, or external package changes    |
| `ci`       | CI/CD workflows, automation scripts, and pipeline configurations |
| `chore`    | Routine maintenance, tool configurations, and repo housekeeping  |
| `revert`   | Reverting a previous commit (include target commit hash in body) |

## Rules and Constraints

1. **Header / Subject Line:**
   - Use imperative, present-tense verbs (`add`, `fix`, `update`, `refactor` — not `added`, `fixes`, `updating`).
   - Keep the subject lowercase after the colon (except for proper nouns, acronyms, or IDs).
   - Do not end the subject line with a period (`.`).
   - Limit the subject line to 50–72 characters maximum.
2. **Scope (Optional):**
   - Use lowercase nouns indicating the affected module, component, or domain (e.g., `feat(auth):`, `fix(api):`, `docs(rules):`).
3. **Body (Optional):**
   - Separate the subject from the body with a single blank line.
   - Explain _why_ the change was made and the context/consequences, not just restating what the diff shows.
   - Wrap body lines at 72 characters.
4. **Breaking Changes:**
   - Indicate breaking changes by adding `!` before the colon (e.g., `feat(api)!: remove v1 endpoints`) or prefixing the footer with `BREAKING CHANGE: <explanation>`.
5. **Per-Phase Atomic Commits & Grouped PRs (`TASK.md` Workflows):**
   - On phased `TASK.md` branches, create **one atomic Conventional Commit per completed, verified phase** (`01`, `02`, …, `N`) using explicit scoped staging (`git add <phase-files>`) rather than lumping every phase into a single end-of-branch commit.
   - Commit uncommitted planning docs first as `docs(plan): ...` when present so Phase `01`'s diff stays purely implementation-focused; commit `/test`, `/review`, and `/ship` (`CHANGELOG.md` / docs) changes as focused `test(...)`, `fix(...)`/`refactor(...)`, and `docs(...)` commits only when those steps modify files.
   - Every phase commit must keep typecheck, tests, and pre-commit hooks green independently (never use `--no-verify`); group all phase commits on `task_branch` into **one Pull Request** listing each phase commit in `templates/PR.md`.
6. **AI / IDE Commit Message Generation:**
   - When generating commit messages (such as clicking "Generate Commit Message" in Trae, Cursor, or similar IDEs), generate **only** the raw commit message text.
   - Do not wrap the commit message in markdown code fences (` ``` `), commentary, or conversational filler.
   - Focus exclusively on the staged diff; never summarize unstaged or unrelated files.
   - Ensure atomic, coherent changes: if multiple disparate changes are detected, identify the primary change or recommend splitting into separate commits.
7. **Pull Request Titles:**
   - Every Pull Request title must follow the exact same `<type>(<optional-scope>): <imperative subject>` format using the allowed commit types above (`feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`), lowercase imperative subject, ≤ 72 characters, and no trailing period.
   - Never rely on GitHub's auto-generated branch-name title (e.g., `"Feat/005 ..."` on multi-commit branches), which fails semantic PR checks such as `amannn/action-semantic-pull-request`.
   - When opening or updating a PR (via `gh pr create --title` / `gh pr edit --title` or the web UI), always supply an explicit validated Conventional Commit title matching the primary change of the branch.
8. **Safety & Hygiene:**
   - Commit, push, or open PRs only when the user or approved `TASK.md` workflow explicitly authorizes it.
   - Inspect `git status` and `git diff` before staging; never stage secrets, `.env` files, or unintended files.
   - Never use `--no-verify` to bypass pre-commit hooks or force push to shared branches without explicit approval.
