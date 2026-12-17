---
title: "Design System Template & DESIGN.md Enforcement Rule"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/001-ui-ux-agent-design-system"
base_commit: "03d2ac1"
status: done
created: "2026-12-17"
tags: [task, phase, template, rules]
---

# Phase 01: Design System Template & `DESIGN.md` Enforcement Rule

## Objective

- Create an AI-optimized, web+mobile `.templates/DESIGN.md` template and update `.rules/typescript/ui/frontend.md` so every styling or component task reads repo-root `DESIGN.md` first and enforces the 4 anti-slop craft pillars.

## Prerequisites

- None.
- Active branch must match `feat/001-ui-ux-agent-design-system` before editing files.

## Scope & Files

- **In Scope:**
  - `.templates/DESIGN.md` — Structured, machine-readable design system template (mood board traceability, visual dials, color token layers, typography scale & font stacks, 4px/8px spacing & responsive/mobile ergonomics, radii/elevation/materials, motion & spring physics, component state contracts, accessibility/touch targets, anti-slop rules, and AI read-first enforcement header).
  - `.rules/typescript/ui/frontend.md` — Add mandatory `DESIGN.md` read-first pre-requisite section and cross-reference to the 4 craft pillars (`emil-design-eng`, `apple-design`, `better-ui`, `ui-ux-pro-max`).
- **Out of Scope:**
  - `.skills/engineering/ui-ux/` (Phase 02), `.agents/ui-ux-agent/` (Phase 03), CLI code changes (Phase 04).
- **Applicable Rules & Principles:** [`.rules/typescript/ui/frontend.md`](../../../.rules/typescript/ui/frontend.md), [`.principles/open-closed.md`](../../../.principles/open-closed.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `T01-1` — Author `.templates/DESIGN.md` with clear placeholder tokens (`{{project_name}}`, `{{date}}`) and structured tables/tokens usable across Web (CSS Variables / Tailwind) and Mobile (React Native / Expo / NativeWind / SwiftUI).
- [x] `T01-2` — Include an explicit `AI Enforcement Contract` block at the top of `.templates/DESIGN.md` instructing coding agents to load tokens/rules before creating or editing any UI component and to flag missing tokens rather than inventing ad-hoc styles.
- [x] `T01-3` — Update `.rules/typescript/ui/frontend.md` to require checking and reading repo-root `DESIGN.md` before styling/component edits (with fallback prompt to run `ui-ux` skill or `ctx scaffold design` when absent) while preserving valid `schemas/typescript-rule.schema.json` frontmatter and `.principles/` bidirectional links.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check`
- **Test Cases:**
  - `.templates/DESIGN.md` is discovered by `asset-catalog.ts` (`ctx list templates`).
  - `.rules/typescript/ui/frontend.md` passes `schemas/typescript-rule.schema.json` and principle cross-reference checks.
  - Template covers fonts, sizes, colors (primitive/semantic/component + dark mode), spacing, radii, shadows, motion physics, mobile touch/safe-area specs, component states, and anti-slop guardrails.

## Risks & Rollback

- Keep `.templates/DESIGN.md` focused and machine-scannable (avoid prose bloat that dilutes AI adherence). Revert cleanly via `git checkout -- .templates/DESIGN.md .rules/typescript/ui/frontend.md`.
