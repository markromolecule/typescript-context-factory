---
title: "Upgrade templates/DESIGN.md with Grill State & Anti-Generic UX Contracts"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/015-ui-ux-skill-and-design-template"
base_commit: "1e3208b"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, templates, ui-ux]
---

# Phase 02: Upgrade `templates/DESIGN.md` with Grill State & Anti-Generic UX Contracts

## Objective

- Upgrade `templates/DESIGN.md` (~95–115 lines) so every generated repo-root `DESIGN.md` tracks `status`/`grill_status`, locks page-level UX composition and navigation/chrome/footer architecture against card soup and generic templates, declares project-specific Design Anti-Goals, and preserves compact token/motion/accessibility contracts.

## Prerequisites

- Phase 01 (`01-ui-ux-skill-and-references.md`) completed.
- Active branch must match `feat/015-ui-ux-skill-and-design-template` before editing files.

## Scope & Files

- **In Scope:**
  - `templates/DESIGN.md` — add `status`/`grill_status` + `canonical_sources` frontmatter, Section 2 (**UX Architecture & Page Composition Grammar**: default page paradigm, Card Discipline rule, Page Archetype Map), Section 3 (**Navigation, Chrome & Footer Architecture**: desktop/mobile shell, header restraint, footer policy), **Design Anti-Goals**, and sharpened **Anti-Slop & Anti-Generic Rejection Gate**.
- **Out of Scope:**
  - `skills/engineering/ui-ux/` (Phase 01), `agents/` & `rules/` (Phase 03), `scripts/` (non-goal).
- **Applicable Rules & Principles:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md), [`principles/open-closed.md`](../../../principles/open-closed.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 02.1 — Update `templates/DESIGN.md` frontmatter (`status`, `grill_status`, `canonical_sources` referencing `apple-design`, `ui-ux-pro-max`, `apple-hig`).
- [x] 02.2 — Add concise **UX Architecture & Page Composition Grammar** (layout paradigm, Card Discipline, Page Archetype Map) and **Navigation, Chrome & Footer Architecture** sections.
- [x] 02.3 — Retain and sharpen Color Tokens, Typography & Numeric Precision, Spacing/Radii/Elevation, Motion & States, Design Anti-Goals, and the Anti-Slop Rejection Gate within ~95–115 lines.

## Verification

- **Checks:** `wc -l templates/DESIGN.md && pnpm format:check` (or `pnpm format` then `pnpm format:check`).
- **Test Cases:** Template stays within ~95–115 lines, preserves all placeholder variables cleanly, has valid Markdown tables/frontmatter, and aligns 1:1 with `skills/engineering/ui-ux/references/design-grill-and-ux.md`.

## Risks & Rollback

- Risk of token bloat if template grows too verbose; mitigate by keeping compact tables and concise directives (≤ 120 lines). Rollback via `git checkout -- templates/DESIGN.md`.
