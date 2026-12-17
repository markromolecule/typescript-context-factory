---
name: ui-ux
description: Audit user mood boards as a pre-requisite, create or maintain repo-root DESIGN.md from .templates/DESIGN.md, and enforce anti-slop web/mobile UI craftsmanship across emil-design-eng, apple-design, better-ui, and ui-ux-pro-max (/ui-ux, [UI-UX]).
compatibility: Requires .templates/DESIGN.md and .rules/typescript/ui/frontend.md
tags: [ui-ux, design-system, frontend, mobile, anti-slop]
---

# UI/UX Design System & Anti-Slop Craftsmanship

Establish a mood-board-grounded `DESIGN.md` at the user's repository root and enforce consistent, high-craft web and mobile UI implementation across every styling and component task.

## Agent Role Ownership

- **Primary Owner:** [`ui-ux-agent`](../../../.agents/ui-ux-agent/AGENT.md) (mood board audit, `DESIGN.md` authorship, design engineering reviews, anti-slop enforcement).
- **Governing Rule:** [`.rules/typescript/ui/frontend.md`](../../../.rules/typescript/ui/frontend.md).

## Four Craft Pillars (Load on Demand)

| Pillar                                                  | Primary Focus                                                                           |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`emil-design-eng.md`](./references/emil-design-eng.md) | Animation decision framework, <300ms curves, interruptible transitions, origin-aware UI |
| [`apple-design.md`](./references/apple-design.md)       | Apple HIG clarity, spring physics, concentric radii, optical alignment, mobile targets  |
| [`better-ui.md`](./references/better-ui.md)             | Hairline borders, layered shadows, `tabular-nums`, explicit states, layout rhythm       |
| [`ui-ux-pro-max.md`](./references/ui-ux-pro-max.md)     | Structured `DESIGN.md` tokens, design dials, WCAG AA/AAA, SVG-only icons, CLS hygiene   |

## Procedure

### 1. Mood Board Pre-Requisite Gate (Mandatory Before `DESIGN.md`)

- Before creating or redefining a visual system, check for user mood boards in:
  1. Repo paths: `docs/design/moodboard/`, `design/moodboard/`, or mood board links inside `docs/context/`.
  2. Conversation inputs: attached images, screenshots, Figma links, or reference URLs.
- Extract concrete visual cues from the mood board: palette temperature, neutral tint, typographic personality, density, corner radius character, surface elevation/materials, and motion feel.
- **If no mood board is found:** Pause and ask the user to share mood board files, screenshots, Figma links, or reference sites before drafting `DESIGN.md`. Only proceed from a written brief or archetype if the user explicitly confirms they have no mood board and opts in.

### 2. Create or Update Repo-Root `DESIGN.md`

- Scaffold repo-root `DESIGN.md` from [`.templates/DESIGN.md`](../../../.templates/DESIGN.md) (or run `ctx scaffold design <project>`).
- Populate every section with concrete values derived from the mood board: Design Dials, Primitive/Semantic/Component color tokens (Light + Dark), Web + Mobile typography scale, 4px/8px spacing & safe areas, concentric radii, shadows/materials, motion/spring tokens, component state contracts, and anti-slop rules.
- Verify WCAG AA contrast (≥ 4.5:1 body, ≥ 3:1 large/UI) and present `DESIGN.md` for user approval before component implementation.

### 3. Enforce Read-First Discipline on Every Styling / Component Task

- Whenever creating, styling, or modifying any web or mobile component, screen, or stylesheet:
  1. **Read repo-root `DESIGN.md` first** — treat it as the single source of truth for fonts, sizes, colors, spacing, radii, shadows, and motion.
  2. **If `DESIGN.md` is missing**, stop and ask to run Steps 1–2 (mood board gate → `DESIGN.md`) instead of improvising styles.
  3. **Use semantic tokens only** — never hardcode hex values, arbitrary spacing, raw `ease-in` / `scale(0)` entrances, or unapproved fonts; propose adding missing tokens to `DESIGN.md` first.
  4. **Consult the relevant craft pillar reference(s)** above for animations, overlays, mobile ergonomics, visual polish, and accessibility.

### 4. Anti-Slop Review & Polish (`Before | After | Why`)

- When reviewing existing UI code or finishing a component, audit against all four pillars and report micro-improvements in a concise `Before | After | Why` table referencing exact `DESIGN.md` tokens and craft rules.

## Quality Gates

- Mood board pre-requisite verified (or explicit user opt-in recorded in `DESIGN.md` Section 1).
- Repo-root `DESIGN.md` exists, matches `.templates/DESIGN.md` structure, and covers both web and mobile tokens where applicable.
- Zero generic AI clichés (raw `#0000FF`, untouched Tailwind defaults, neon glows, generic `rounded-lg shadow-md` cards, emojis as icons, missing focus rings, or sluggish >300ms animations).
