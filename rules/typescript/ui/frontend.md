---
name: frontend
description: Enforce styling guidelines for typography, color, spacing, layout, responsiveness, and motion to eliminate generic LLM styling and ensure premium craftsmanship.
scope: All frontend UI styling, typography, colors, layouts, and animations.
appliesTo:
  [
    "**/src/**/components/**/*.tsx",
    "**/src/**/styles/**/*.css",
    "**/app/**/*.tsx",
    "**/app/**/*.css",
  ]
layers: ["ui", "components"]
principles: ["principles/open-closed.md", "principles/kiss.md"]
alwaysApply: false
---

# Frontend Styling and Craftsmanship

This rule defines the core guidelines for frontend styling. It replaces generic LLM styling clichés with a consistent, premium design system built on strict scales, semantic tokens, and purposeful motion across web and mobile surfaces.

## Mandatory `DESIGN.md` Read-First Contract

- **Check repo-root `DESIGN.md` before any styling or component edit:** Every task that creates, styles, or modifies UI screens, layouts, components, or stylesheets MUST read an approved repo-root `DESIGN.md` (`status: approved`, `grill_status: completed | user-opted-out`) first and enforce its **UX Architecture** (layout paradigm, Card Discipline, navigation/footer policy, Design Anti-Goals) alongside its declared semantic tokens.
- **No ad-hoc token invention:** Never hardcode raw hex values, arbitrary spacing, or unapproved font stacks when `DESIGN.md` defines semantic tokens. If a required token is missing, propose adding it to `DESIGN.md` first.
- **Missing or ungrilled `DESIGN.md` fallback:** If the repository has no approved root `DESIGN.md`, pause and instruct the user to run the `ui-ux` skill (Mood Board → canonical external sources → mandatory `⏸` Design Grill → `DESIGN.md`) scaffolded from `templates/DESIGN.md` before inventing a visual system.
- **Canonical source & anti-generic discipline:** Ground layout, motion, materials, and accessibility in the canonical upstream sources routed by `ui-ux` (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, and live Apple HIG Markdown) rather than generic LLM templates—prioritizing content-first deference, whitespace/hairline dividers over boxed card soup, concentric radii, interruptible `<300ms` transitions/springs, `tabular-nums`, WCAG AA contrast, SVG-only iconography, and `CLS < 0.1`.

## Anti-Patterns to Avoid

- **Card soup & box-in-a-box layouts** — never wrap every page section, KPI row, form, or prose block in generic `bg-white rounded-lg shadow-md p-6` cards; use whitespace, alignment, typographic hierarchy, hairline translucent dividers, and subtle surface stepping (max 3 tiers) first, reserving cards strictly for discrete, heterogeneous, or clickable peer items.
- **Generic boilerplate headers, footers & heroes** — never slap a 6-link centered marketing navbar, oversized welcome banner, or bloated 4-column link-farm footer onto an app workspace; keep chrome quiet and context-aware with at most one primary action per surface.
- **Oversaturated blues & AI clichés** — no raw/default blue accents (`#0000ff`, untouched Tailwind `blue-500`), purple-gradient hero clichés, decorative badge spam above every heading, or emojis used as UI icons; use curated palette tokens and a single vector SVG icon family.
- **Neon button glows** — no bright drop-shadows or glow effects on interactive elements.
- **Decorative or sluggish animation** — no looping, bouncing, or attention-seeking motion; never animate routine high-frequency actions, never use `ease-in` or `scale(0)` on UI entrances, and keep standard UI transitions under `300ms`.
- **Missing focus rings** — never remove keyboard focus indicators (`outline: none`) without providing a high-contrast `:focus-visible` replacement.

## Typography

### Scale & Hierarchy

- Use a strict typographic scale based on a major third (1.25) or minor third (1.20) for font sizes.
- Limit headings to standard levels; distinguish them clearly through size, weight, and tracking.

### Line Length & Line Height

- Body copy: 60–75 characters per line (30–45ch for multi-column layouts).
- Line height — Headings: `1.1`–`1.25`. Body: `1.5`–`1.65`. Small text/buttons: `1.25`–`1.4`.

### Letter Spacing (Tracking)

- Large headlines (≥ 24px): reduce slightly, e.g. `-0.02em`. Small uppercase text (≤ 12px): increase slightly, e.g. `0.05em`–`0.1em`.

### Font Stack

| Role                   | Default Font Stack                                       | Weights  | Tracking / Leading | Constraints                                      |
| :--------------------- | :------------------------------------------------------- | :------- | :----------------- | :----------------------------------------------- |
| **Display / Headings** | System Sans, Inter, system-ui                            | 600, 700 | `-0.02em` / `1.2`  | Never use thin/light weights for large headings. |
| **Body**               | System Sans, -apple-system, BlinkMacSystemFont, Segoe UI | 400, 500 | `normal` / `1.6`   | Keep line length readable (60–75ch).             |
| **Code / Monospace**   | SFMono-Regular, Consolas, Liberation Mono, Menlo         | 400      | `normal` / `1.4`   | Use for code blocks, logs, numeric data.         |
| **Interactive / UI**   | System Sans, Inter, system-ui                            | 500, 600 | `0.02em` / `1.25`  | Keep text concise; capitalize consistently.      |

- Adhere to standardized system font stack and weight constraints.

## Color

### Palette

- Define a curated palette: one dominant neutral, one primary brand accent, and selective semantic colors (success, warning, error, info).
- Avoid raw CSS colors (e.g. `blue`, `#0000ff`).

### Token Layers

- **Primitive** — base colors mapped to raw color codes.
- **Semantic** — purpose-driven tokens (`color-bg-base`, `color-text-body`, `color-border-subtle`).
- **Component** — component-specific overrides using semantic tokens.
- Organize colors into primitive, semantic, and component token layers.

### Contrast & Dark Mode

- Minimum contrast: 4.5:1 for normal body text, 3:1 for large text (≥ 18pt / 24px) — WCAG AA.
- Dark mode must use CSS variables; prefer deep dark grays/slates over pure black (`#000`) to avoid glare while preserving contrast.

### Status Indicators

- Never rely on color alone to indicate status — pair with text labels, icons, or patterns.

## Layout & Spacing

### Grid System

- Align all layouts to an 8px grid (4px sub-grid for tight spacing). Margins, paddings, gaps, and sizes must be multiples of 4px or 8px.

### Responsive Breakpoints

- **Mobile** (`< 640px`) — single column, full-width elements, tap targets ≥ 44×44px.
- **Tablet** (`640–1024px`) — multi-column where appropriate, adjusted margins.
- **Desktop** (`≥ 1024px`) — constrained max container width (typically 1200–1400px).
- Enforce responsive breakpoints with mobile-first base styles and tap target constraints.

### Layout Method

- Design mobile-first: base styles for mobile, `min-width` media queries add complexity for larger screens. Use CSS Grid for overall page layout and multi-dimensional grids; use Flexbox for linear, one-dimensional alignment.

## Motion

### Purpose

- Use transitions/animation only to guide attention, establish spatial relationships, or confirm user actions. Avoid decorative or looping motion.

### Durations

- Simple hover/active states: `150–200ms` (ease-in-out or cubic-bezier). Dialogs/drawers opening: `250–350ms` (ease-out / deceleration curve). Complex screen transitions: `300–400ms`.

### Properties

- Limit transitions to performant properties (`transform`, `opacity`). Avoid animating layout properties (`height`, `width`, `margin`, `top`) — they trigger reflows.

### Reduced Motion

- Wrap all animations in `@media (prefers-reduced-motion: reduce)` to disable or simplify motion for users who request it.

## Governing Principles

- [Open/Closed Principle](../../../principles/open-closed.md) — Structure colors and themes across layered tokens (primitive → semantic → component) so dark mode and brand variations extend cleanly without rewriting component styles.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Use disciplined typographic scales, 4px/8px spacing grids, and purposeful transitions instead of ad-hoc one-off styles or decorative animations.
