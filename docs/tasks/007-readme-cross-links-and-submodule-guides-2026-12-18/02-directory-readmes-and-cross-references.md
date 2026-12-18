---
title: "Create Missing Category-Hub READMEs & Update Directory Indexes"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/007-readme-cross-links-and-submodule-guides"
base_commit: "3164814"
status: done
created: "2026-12-18"
tags: [task, phase, docs, readme]
---

# Phase 02: Create Missing Category-Hub READMEs & Update Directory Indexes

## Objective

- Create every missing top-level and category-hub `README.md` and refresh all 8 existing non-root `README.md`s with valid `schemas/index.schema.json` frontmatter, complete child indexes, and explicit parent/sibling cross-references.

## Prerequisites

- Phase `01` complete (`README.md` excluded from flat principle/rule discovery and dynamic index validation active).
- Active branch must match `feat/007-readme-cross-links-and-submodule-guides` before editing files.

## Scope & Files

- **In Scope (New `README.md`s):**
  - `.principles/README.md` — Index all 8 principles + links to `.rules/typescript/`, `schemas/principles.schema.json`, and `scripts/check-staleness.ts`.
  - `.github/README.md` — Index all 5 workflows (`ci.yml`, `pr-checks.yml`, `daily-maintenance.yml`, `security.yml`, `release.yml`), `dependabot.yaml`, and `.github/actions/setup/action.yml`, linked to `scripts/`.
  - `.rules/global/README.md` — Index all 3 global rules + link to `schemas/global-rule.schema.json`.
  - `.rules/typescript/README.md` — Hub linking all 5 TypeScript rule domains (`api/`, `common/`, `database/`, `hooks/`, `ui/`) + `.principles/` & `schemas/typescript-rule.schema.json`.
  - `.rules/typescript/{api,common,database,hooks,ui}/README.md` — Domain indexes listing every rule file with purpose & governing principles.
  - `.skills/{engineering,productivity}/README.md` — Category indexes listing every skill, owner agent, and handoff relationship.
  - `docs/{adr,context,guide,tasks}/README.md` — Single-source indexes (`adr/` → `ADR-0001`..`ADR-0007`, `context/` → delegates to `CONTEXT-MAP.md`, `guide/` → links `HOME.md` + planned guides, `tasks/` → `001`..`007` `TASK.md` plans).
- **In Scope (Updated Existing `README.md`s):**
  - `.agents/README.md`, `.evals/README.md`, `.rules/README.md`, `.skills/README.md`, `.templates/README.md`, `docs/README.md`, `schemas/README.md`, `scripts/README.md` — Add `Related Directories` / `Connected To` cross-links, bring `scripts/README.md` up to date with `index-integrity.ts`, and link all sub-hubs.
- **Out of Scope:**
  - Root `README.md` rewrite and `docs/guide/` split (Phase `03`).
  - `.skills/` and `.evals/` workflow updates (Phase `04`).
- **Applicable Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md)

## Tasks

- [x] `02.1` — Create `.principles/README.md` and `.github/README.md` with valid `index` frontmatter and complete child/cross-repo links.
- [x] `02.2` — Create `.rules/global/README.md`, `.rules/typescript/README.md`, and the 5 domain READMEs under `.rules/typescript/{api,common,database,hooks,ui}/README.md`, then update `.rules/README.md`.
- [x] `02.3` — Create `.skills/engineering/README.md` and `.skills/productivity/README.md`, then update `.skills/README.md`, `.agents/README.md`, `.templates/README.md`, `.evals/README.md`, `schemas/README.md`, and `scripts/README.md` with cross-references.
- [x] `02.4` — Create `docs/{adr,context,guide,tasks}/README.md` and update `docs/README.md` to link all four `docs/` hubs and their relationships.

## Verification

- **Checks:** `pnpm validate && pnpm check:staleness`
- **Test Cases:** Zero findings across all created/updated directory READMEs (only Phase `03` guide files pending if referenced in `docs/guide/README.md`); `check-staleness.ts` still reports exactly 8 principles.

## Risks & Rollback

- Ensure `docs/guide/README.md` only links files that exist (or link planned bite-sized guides in Phase `03` right after creating them). Rollback via `git checkout` / removing new `README.md` files.
