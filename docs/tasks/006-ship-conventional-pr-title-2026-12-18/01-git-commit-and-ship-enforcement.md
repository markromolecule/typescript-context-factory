---
title: "Extend git-commit.md & Harden ship/SKILL.md"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "fix/006-ship-conventional-pr-title"
base_commit: "95f00c1"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, git-commit, ship]
---

# Phase 01: Extend `git-commit.md` & Harden `ship/SKILL.md`

## Objective

- Make `.rules/global/git-commit.md` the single source of truth for both Conventional Commit messages and Pull Request titles, and harden `.skills/productivity/ship/SKILL.md` with explicit pre-push commit-subject verification and Conventional Commit PR creation/update via `gh pr create` / `gh pr edit`.

## Prerequisites

- None.
- Active branch must match `fix/006-ship-conventional-pr-title` before editing files.

## Scope & Files

- **In Scope:**
  - `.rules/global/git-commit.md` — Update description/intro and add a concise **Pull Request Titles** section (same 10 Conventional Commit types, optional lowercase scope, imperative lowercase subject, ≤ 72 chars, no trailing period, warning against branch-derived multi-commit PR titles).
  - `.skills/productivity/ship/SKILL.md` — Add pre-push `git log --format=%s <base_commit>..HEAD` verification, inspect repo PR title workflows (e.g., `.github/workflows/pr-checks.yml`), create/update the PR with a validated Conventional Commit `--title` via `gh pr create` / `gh pr edit` (ready-for-review by default when `TASK.md` is approved & `gh` is authenticated; copy-ready command + exact title fallback if `gh` is unavailable — never bare `/pull/new/...` alone), and tighten Quality Gates (staying ≤ 120 lines).
  - `.skills/productivity/ship/agents/openai.yaml` — Sync `short_description` and `default_prompt` to include Conventional Commit PR creation.
- **Out of Scope:**
  - `.github/workflows/pr-checks.yml` (stays strict and untouched).
  - Agent prompts, workflow handoff docs, and eval suite (Phase 02).
- **Applicable Rules & Principles:** [`schemas/global-rule.schema.json`](../../../schemas/global-rule.schema.json), [`schemas/skill.schema.json`](../../../schemas/skill.schema.json), [`scripts/lib/validators/skill-integrity.ts`](../../../scripts/lib/validators/skill-integrity.ts).

## Tasks

- [x] 1.1 — Add **Pull Request Titles** rules to `.rules/global/git-commit.md` matching Conventional Commits and `amannn/action-semantic-pull-request`.
- [x] 1.2 — Harden `.skills/productivity/ship/SKILL.md` Steps 3 & 4 and Quality Gates (pre-push commit-subject audit + `gh pr create`/`gh pr edit` Conventional Commit PR title + safe fallback, staying ≤ 120 lines).
- [x] 1.3 — Update `.skills/productivity/ship/agents/openai.yaml`.

## Verification

- **Checks:** `node scripts/validate.ts --strict && wc -l .skills/productivity/ship/SKILL.md`
- **Test Cases:** Confirm `git-commit.md` passes `global-rule.schema.json`, `ship/SKILL.md` stays ≤ 120 lines with zero broken links, and `agents/openai.yaml` parses cleanly.

## Risks & Rollback

- Keep `ship/SKILL.md` lean to avoid token bloat (`≤ 120` lines). Easy rollback via `git checkout -- .rules/global/git-commit.md .skills/productivity/ship/`.
