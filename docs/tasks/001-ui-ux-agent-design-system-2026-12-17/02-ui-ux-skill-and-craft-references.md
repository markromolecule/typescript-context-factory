---
title: "UI/UX Skill & Modular Four-Pillar Craft References"
type: phase
parent: "./TASK.md"
phase: "02"
task_branch: "feat/001-ui-ux-agent-design-system"
base_commit: "03d2ac1"
status: done
created: "2026-12-17"
tags: [task, phase, skill, ui-ux]
---

# Phase 02: UI/UX Skill & Modular Four-Pillar Craft References

## Objective

- Author `.skills/engineering/ui-ux/` with a lean `SKILL.md` (≤ 120 lines), valid `agents/openai.yaml`, and 4 per-pillar `references/*.md` craft guides implementing the mood board pre-requisite gate and repo-root `DESIGN.md` workflow.

## Prerequisites

- Phase 01 completed (`.templates/DESIGN.md` and `.rules/typescript/ui/frontend.md` in place so `compatibility` and relative links validate).
- Active branch must match `feat/001-ui-ux-agent-design-system` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/engineering/ui-ux/SKILL.md` — Lean procedure (≤ 120 lines): mood board pre-requisite scan & pause gate, `DESIGN.md` generation/update from `.templates/DESIGN.md`, read-first enforcement on styling/component tasks, Before/After/Why review output, and explicit links to `.agents/ui-ux-agent/AGENT.md` and all 4 `references/*.md`.
  - `.skills/engineering/ui-ux/agents/openai.yaml` — Valid `interface.display_name`, `interface.short_description`, and `interface.default_prompt`.
  - `.skills/engineering/ui-ux/references/emil-design-eng.md` — Animation decision framework (<300ms, custom curves, never `ease-in`/`scale(0)` entrances), interruptible transitions, origin-aware popovers, tooltip delay skipping, `@starting-style`, tactile feedback, and Before/After/Why review table.
  - `.skills/engineering/ui-ux/references/apple-design.md` — Apple HIG craft: spring physics & velocity handoffs, 1:1 direct manipulation, clear visual hierarchy, optical alignment, concentric radii, translucent materials, Dynamic Type, 44×44pt touch targets, and safe areas.
  - `.skills/engineering/ui-ux/references/better-ui.md` — Anti-slop visual craft: layered shadows/hairline borders, restrained contrast, typography micro-details (`tabular-nums`, tight headline tracking, `text-wrap: balance`), purposeful hover/focus/active/disabled states, and layout rhythm.
  - `.skills/engineering/ui-ux/references/ui-ux-pro-max.md` — Structured `DESIGN.md` design intelligence: product-type style profiling, design dials (variance/motion/density), WCAG AA/AAA contrast audits, SVG-only iconography, CLS/performance guardrails, and priority UX checklist.
- **Out of Scope:**
  - `.agents/ui-ux-agent/` prompt authoring (Phase 03; note bi-link validation passes once Phase 03 updates `AGENT.md`).
- **Applicable Rules & Principles:** [`.rules/typescript/ui/frontend.md`](../../../.rules/typescript/ui/frontend.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md).

## Tasks

- [x] `T02-1` — Author the 4 focused `references/*.md` files with actionable, non-overlapping rules, concrete token/CSS/mobile patterns, and anti-slop checklists (distilled cleanly, zero third-party copy-paste bloat).
- [x] `T02-2` — Author `.skills/engineering/ui-ux/SKILL.md` (strictly ≤ 120 lines) with valid `schemas/skill.schema.json` frontmatter (`compatibility: Requires .templates/DESIGN.md and .rules/typescript/ui/frontend.md`), linking `.agents/ui-ux-agent/AGENT.md`, `.templates/DESIGN.md`, and all 4 `references/*.md` files.
- [x] `T02-3` — Author `.skills/engineering/ui-ux/agents/openai.yaml` matching existing skills (`context`, `plan`, `grill-with-docs`).

## Verification

- **Checks:** `wc -l .skills/engineering/ui-ux/SKILL.md` (must be ≤ 120) and `pnpm validate:strict` (after Phase 03 wires `AGENT.md` `skills` bi-link).
- **Test Cases:**
  - Zero orphaned files in `.skills/engineering/ui-ux/references/` (all 4 linked from `SKILL.md`).
  - Zero broken relative links inside `SKILL.md` or any `references/*.md`.
  - Mood board pre-requisite gate explicitly checks `docs/design/moodboard/`, `design/moodboard/`, and user-provided Figma/URLs/images, pausing to ask if absent with opt-in fallback only.

## Risks & Rollback

- Exceeding 120 lines in `SKILL.md` fails `skill-integrity.ts`; keep detailed checklists in `references/*.md`. Revert cleanly by removing created reference/yaml files and restoring `.skills/engineering/ui-ux/SKILL.md`.
