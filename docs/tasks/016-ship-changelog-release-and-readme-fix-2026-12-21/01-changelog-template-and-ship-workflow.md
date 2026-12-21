---
title: "Add CHANGELOG Template, Root CHANGELOG & Two-Mode Ship Workflow"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/016-ship-changelog-release-and-readme-fix"
base_commit: "6a97734"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, ship, changelog]
---

# Phase 01: Add `CHANGELOG.md` Template, Root `CHANGELOG.md` & Two-Mode `/ship` Workflow

## Objective

- Create `templates/CHANGELOG.md` and root `CHANGELOG.md` (with `## [Unreleased]` notes), and upgrade `/ship`, `pr-workflow.md`, `templates/PR.md`, and `pr-agent` to mandate `[Unreleased]` changelog entries on every PR while gating Git release tagging (`vX.Y.Z`) strictly behind explicit opt-in and `⏸` push confirmation.

## Prerequisites

- None (first phase).
- Active branch must match `feat/016-ship-changelog-release-and-readme-fix` before editing files.

## Scope & Files

- **In Scope:**
  - `templates/CHANGELOG.md` (new) — Keep a Changelog 1.1.0 + SemVer starter template with `[Unreleased]`, standard sections (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`), and compare link placeholders.
  - `CHANGELOG.md` (new) — repo-root changelog bootstrapped from `templates/CHANGELOG.md` documenting recent `[Unreleased]` highlights (no tag cut).
  - `skills/productivity/ship/SKILL.md` (≤ 120 lines) — add `templates/CHANGELOG.md` compatibility, mandatory `[Unreleased]` update in PR Mode, and explicit opt-in Release Mode (never auto-triggered).
  - `skills/productivity/ship/references/pr-workflow.md` — add `CHANGELOG.md` entry contract + Section 6 **Opt-In Release Tagging Workflow** (promote `[Unreleased]` → `[X.Y.Z]`, sync `package.json`, annotated tag `git tag -a vX.Y.Z`, `⏸` confirm before `git push origin vX.Y.Z`).
  - `skills/productivity/ship/agents/openai.yaml` — update host metadata description/prompt.
  - `templates/PR.md` — include `CHANGELOG.md` (`[Unreleased]`) verification item in Docs & Merge-Readiness Checklist.
  - `agents/pr-agent/AGENT.md` — reflect mandatory `[Unreleased]` changelog updates and gated opt-in release tagging.
- **Out of Scope:**
  - `.github/` rename & `scripts/` validators (Phase 02), root `README.md` & guides (Phase 03), and pushing any Git tag (non-goal).
- **Applicable Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`principles/kiss.md`](../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md).

## Tasks

- [x] 01.1 — Create `templates/CHANGELOG.md` and bootstrap repo-root `CHANGELOG.md`.
- [x] 01.2 — Update `skills/productivity/ship/SKILL.md` (≤ 120 lines), `references/pr-workflow.md`, and `agents/openai.yaml` with two-mode PR vs. opt-in Release Tagging rules.
- [x] 01.3 — Update `templates/PR.md` and `agents/pr-agent/AGENT.md`.

## Verification

- **Checks:** `wc -l skills/productivity/ship/SKILL.md && pnpm format && pnpm format:check`
- **Test Cases:** `SKILL.md` ≤ 120 lines; `templates/CHANGELOG.md` declared in `compatibility`; explicit rule banning automatic tag creation/push during normal PR shipping.

## Risks & Rollback

- Keep `SKILL.md` concise so it stays well under `MAX_SKILL_LINES = 120`, placing detailed release-tag CLI steps in `references/pr-workflow.md`; rollback via `git checkout -- skills/productivity/ship/ templates/PR.md agents/pr-agent/AGENT.md` and deleting new changelog files.
