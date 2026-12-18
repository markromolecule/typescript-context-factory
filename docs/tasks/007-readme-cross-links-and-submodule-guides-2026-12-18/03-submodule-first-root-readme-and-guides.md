---
title: "Submodule-First Root README & Bite-Sized Developer Guides"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/007-readme-cross-links-and-submodule-guides"
base_commit: "3164814"
status: done
created: "2026-12-18"
tags: [task, phase, docs, guides, submodule]
---

# Phase 03: Submodule-First Root README & Bite-Sized Developer Guides

## Objective

- Make Git submodule adoption at the top of a host repository the front-and-center onboarding path in root `README.md`, and reorganize `docs/guide/` into scannable, up-to-date, interconnected guides reflecting the current codebase.

## Prerequisites

- Phase `02` complete (all directory and category-hub `README.md` files in place).
- Active branch must match `feat/007-readme-cross-links-and-submodule-guides` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md` — Rewrite as a clear, submodule-first entry point: 60-second `.context-factory/` quickstart (noting custom paths also work), visual architecture/relationship map linking all 10 top-level directories (`.agents/`, `.evals/`, `.github/`, `.principles/`, `.rules/`, `.skills/`, `.templates/`, `docs/`, `schemas/`, `scripts/`), link to `docs/guide/HOME.md` & bite-sized guides, schemas table, and maintenance commands.
  - `docs/guide/HOME.md` — Streamlined guide hub orienting new users and linking the 4 focused guides below (preserving backwards compatibility for existing `HOME.md` links).
  - `docs/guide/submodule-setup.md` — Step-by-step Git submodule installation (`.context-factory/` default + custom mount path note), cloning with `--recurse-submodules`, `sync-skills.ts` (project vs global targets table), host `package.json` & `AGENTS.md`/`CLAUDE.md` integration, updating the submodule, and troubleshooting.
  - `docs/guide/workflow-guide.md` — Clear walkthrough of the 5 agents (`pm`, `architect`, `ui-ux`, `db`, `devops`), 10 skills, interactive pre-plan gates (`context → grill-with-docs → adr → plan`), and autonomous post-plan delivery (`execute → test → review → ship` with Conventional Commit PRs and dual-surface API docs).
  - `docs/guide/architecture-and-relationships.md` — Easy-to-read visual map and relationship matrix explaining how principles, rules (including hybrid Prisma+Kysely and API docs), agents, skills, templates, evals, schemas, scripts, and GitHub Actions connect.
  - `docs/guide/maintenance.md` — Guide for contributing to or maintaining the factory: `validate:strict`, `check:staleness`, `sync-skills`, index completeness rules (`ADR-0007`), CI/daily cron automation, and Conventional Commits.
  - `docs/guide/README.md` — Sync links to `HOME.md` and all 4 focused guides.
- **Out of Scope:**
  - Editing `.skills/` or `.evals/` (Phase `04`).
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md)

## Tasks

- [x] `03.1` — Author the 4 bite-sized guides (`submodule-setup.md`, `workflow-guide.md`, `architecture-and-relationships.md`, `maintenance.md`) under `docs/guide/`, using crisp headings, copy-paste commands, and cross-links.
- [x] `03.2` — Refactor `docs/guide/HOME.md` into a clean, scannable hub linking all 4 guides and update `docs/guide/README.md`.
- [x] `03.3` — Rewrite root `README.md` to lead with the 60-second Git submodule quickstart, full connected repository map, guide links, schema contracts, and contributor commands.
- [x] `03.4` — Run Prettier formatting (`pnpm format`) and verify strict validation passes cleanly.

## Verification

- **Checks:** `pnpm validate:strict && pnpm check:staleness && pnpm format:check`
- **Test Cases:** All index READMEs and all 5 `docs/guide/*.md` files pass schema, relative-link, and completeness validation with exit code `0`.

## Risks & Rollback

- Preserve `docs/guide/HOME.md` as a real, valuable entry hub so no external or internal links break. Rollback via `git checkout -- README.md docs/guide/`.
