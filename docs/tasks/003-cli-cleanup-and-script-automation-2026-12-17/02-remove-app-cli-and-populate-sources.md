---
title: "Remove app/ CLI Package & Populate Principle Sources for Strict Mode"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "refactor/003-cli-cleanup-and-script-automation"
base_commit: "3697c64"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, cleanup, principles]
---

# Phase 02: Remove `app/` CLI Package & Populate Principle Sources for Strict Mode

## Objective

- Completely remove the deprecated `app/` and `dist/` directories and populate canonical `sources` on all 8 `.principles/*.md` files so `pnpm validate:strict` passes with zero findings across the entire repository.

## Prerequisites

- Phase 01 completed (`scripts/validate.ts`, `scripts/sync-skills.ts`, `scripts/check-staleness.ts`, `tsconfig.json`, and `package.json` passing).
- Active branch must match `refactor/003-cli-cleanup-and-script-automation` before editing files.

## Scope & Files

- **In Scope:**
  - `app/` — remove entire directory (`app/README.md`, `app/src/**`).
  - `dist/` — remove compiled build output directory if present locally.
  - `.principles/composition-over-inheritance.md` — populate canonical `sources` array (`minItems: 1`).
  - `.principles/dependency-inversion.md` — populate canonical `sources` array.
  - `.principles/interface-segregation.md` — populate canonical `sources` array.
  - `.principles/kiss.md` — populate canonical `sources` array.
  - `.principles/law-of-demeter-tell-dont-ask.md` — populate canonical `sources` array.
  - `.principles/liskov-substitution.md` — populate canonical `sources` array.
  - `.principles/open-closed.md` — populate canonical `sources` array.
  - `.principles/single-responsibility.md` — populate canonical `sources` array.
- **Out of Scope:**
  - `.github/workflows/` updates (Phase 03).
  - Documentation, rules, skills, agents, and eval cleanup (Phase 04).
- **Applicable Rules & Principles:** [`schemas/principles.schema.json`](../../../schemas/principles.schema.json), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `02.1` — Delete `app/` (`git rm -rf app` or filesystem delete) and remove local `dist/` output directory.
- [x] `02.2` — Inspect each of the 8 `.principles/*.md` files and populate accurate, canonical `sources` references (e.g., original published papers/books such as Martin's _Clean Architecture_ / SOLID papers, Gamma et al. _Design Patterns_, Liskov & Wing 1994, Lieberherr & Holland 1989, Kelly Johnson / KISS) satisfying `schemas/principles.schema.json`.
- [x] `02.3` — Run `pnpm format` on modified `.principles/*.md` files and verify `pnpm validate:strict` exits `0` with zero findings across all discovered documents.

## Verification

- **Checks:** `test ! -d app && test ! -d dist && pnpm typecheck && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm `pnpm validate:strict` reports `0 with findings` across all 7 schemas and all context documents (principles, global rules, TypeScript rules, agents, skills, evals, indexes); confirm `pnpm check:staleness` exits `0`.

## Risks & Rollback

- Verify `scripts/lib/loaders/document-discovery.ts` does not reference `app/` before deleting `app/` so index discovery (`app/README.md`) cleanly drops out. Rollback via `git checkout -- app .principles/`.
