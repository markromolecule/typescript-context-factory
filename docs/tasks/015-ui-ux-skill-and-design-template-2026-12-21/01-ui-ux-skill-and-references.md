---
title: "UI/UX Skill External Source Router & Design Grill Reference"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/015-ui-ux-skill-and-design-template"
base_commit: "1e3208b"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, ui-ux]
---

# Phase 01: UI/UX Skill External Source Router & Design Grill Reference

## Objective

- Replace the 4 static paraphrased guideline clones under `skills/engineering/ui-ux/references/` with `external-sources.md` and `design-grill-and-ux.md`, and rewrite `skills/engineering/ui-ux/SKILL.md` (≤ 120 lines) + `agents/openai.yaml` to drive the hybrid source routing and mandatory `⏸` Design Grill workflow.

## Prerequisites

- None (first phase).
- Active branch must match `feat/015-ui-ux-skill-and-design-template` before editing files.

## Scope & Files

- **In Scope:**
  - `skills/engineering/ui-ux/references/external-sources.md` (new) — canonical registry & resolution order for `emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, and live `developer.apple.com/design/human-interface-guidelines.md` topic endpoints + `npx skills add` install commands + compact offline anti-slop floor.
  - `skills/engineering/ui-ux/references/design-grill-and-ux.md` (new) — mandatory `⏸` Design Grill interview branches, anti-generic page layout grammar (alternatives to card soup), navigation/header/footer restraint patterns, and folded tactile/visual polish + `Before | After | Why` audit rules.
  - `skills/engineering/ui-ux/references/{apple-design,better-ui,emil-design-eng,ui-ux-pro-max}.md` (delete) — retire stale paraphrased clones.
  - `skills/engineering/ui-ux/SKILL.md` — lean orchestrator (≤ 120 lines) linking both references, enforcing mood-board gate → mandatory `⏸` Design Grill → `DESIGN.md` → read-first component discipline → anti-generic UX review.
  - `skills/engineering/ui-ux/agents/openai.yaml` — update host metadata description/prompt.
- **Out of Scope:**
  - `templates/DESIGN.md` (Phase 02), `agents/ui-ux-agent/AGENT.md` / `rules/typescript/ui/frontend.md` / guides (Phase 03), and `scripts/` (explicit non-goal).
- **Applicable Rules & Principles:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md), [`principles/kiss.md`](../../../principles/kiss.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md).

## Tasks

- [x] 01.1 — Author `skills/engineering/ui-ux/references/external-sources.md` with resolution order (locally installed skills → live Apple HIG `.md` topic fetch → `npx skills add` setup → compact offline anti-slop floor).
- [x] 01.2 — Author `skills/engineering/ui-ux/references/design-grill-and-ux.md` covering the mandatory `⏸` Design Grill branches, layout grammar vs. card soup, header/footer/chrome restraint, and folded micro-interaction/polish rules.
- [x] 01.3 — Remove the 4 legacy static pillar files under `skills/engineering/ui-ux/references/`.
- [x] 01.4 — Update `skills/engineering/ui-ux/SKILL.md` (≤ 120 lines) and `skills/engineering/ui-ux/agents/openai.yaml`.

## Verification

- **Checks:** `wc -l skills/engineering/ui-ux/SKILL.md && ls -1 skills/engineering/ui-ux/references/` (Phase 01 interim; `pnpm validate:strict` runs cleanly once Phase 03 updates `ui-ux-agent/AGENT.md` links to retired files).
- **Test Cases:** `SKILL.md` ≤ 120 lines; both new references linked from `SKILL.md`; zero broken relative links inside `skills/engineering/ui-ux/`; valid `openai.yaml`.

## Risks & Rollback

- Temporarily breaks `agents/ui-ux-agent/AGENT.md` links to the 4 removed files until Phase 03 updates `AGENT.md` in the same autonomous run; rollback via `git checkout -- skills/engineering/ui-ux/`.
