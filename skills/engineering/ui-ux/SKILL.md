---
name: ui-ux
description: Audit mood boards, consult canonical external UI/UX sources (emilkowalski/apple-design, nextlevelbuilder/ui-ux-pro-max, live Apple HIG Markdown), grill layout and chrome choices, author repo-root DESIGN.md, and enforce anti-generic web/mobile craft (/ui-ux, [UI-UX]).
compatibility: Requires templates/DESIGN.md and rules/typescript/ui/frontend.md
tags: [ui-ux, design-system, frontend, mobile, anti-slop, design-grill]
---

# UI/UX Design System, Source Routing & Anti-Generic Craft

Establish a mood-board-grounded, **grill-verified** repo-root `DESIGN.md` backed by canonical upstream design sources and enforce non-generic web/mobile UI craftsmanship on every styling, layout, and component task.

## Agent Role Ownership

- **Primary Owner:** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (mood board audit, Design Grill, `DESIGN.md` authorship, external source routing, anti-generic UX reviews).
- **Governing Rule:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md).

## Modular References (Load on Demand)

| Reference                                                       | Purpose                                                                                                             |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`external-sources.md`](./references/external-sources.md)       | Resolution router for `apple-design`, `ui-ux-pro-max`, live Apple HIG `.md` topic URLs, install cmds, offline floor |
| [`design-grill-and-ux.md`](./references/design-grill-and-ux.md) | Mandatory `⏸` Design Grill protocol, anti-card-soup & chrome/footer playbook, tactile craft checks, audit table     |

## Procedure

### 1. Mood Board Pre-Requisite Gate (Mandatory Before `DESIGN.md`)

- Check for user mood boards in:
  1. Repo paths: `docs/design/moodboard/`, `design/moodboard/`, or visual references linked in `docs/context/`.
  2. Conversation inputs: attached images, screenshots, Figma links, or reference URLs.
- Extract concrete visual cues: palette temperature, neutral tint, typographic personality, density, layout character, surface materials, and motion feel.
- **If no mood board is found:** Pause and ask for mood board files, screenshots, Figma links, or reference sites before drafting `DESIGN.md`. Only proceed from a written brief if the user explicitly confirms they have none.

### 2. Resolve Canonical External Sources

- Follow [`external-sources.md`](./references/external-sources.md) in strict order:
  1. Check locally installed `apple-design` and `ui-ux-pro-max` skills first (use `ui-ux-pro-max`'s local search CLI when installed).
  2. Fetch targeted live Apple HIG `.md` topic URLs from `https://developer.apple.com/design/human-interface-guidelines.md` (e.g., `layout.md`, `navigation-and-search.md`, `materials.md`, `typography.md`).
  3. If upstream skills are missing locally, reference their canonical `ui-skills.com` pages when online and offer the `npx skills add` install commands; if offline, apply the non-negotiable floor and state which source was unavailable.

### 3. Run Mandatory Interactive Design Grill (`⏸` Stop & Wait)

- Follow [`design-grill-and-ux.md`](./references/design-grill-and-ux.md) to grill the user (1–3 focused questions per turn, stopping to wait for replies) across: product archetype & primary action, page composition & Card Discipline (no card soup), navigation/header/footer paradigm, Design Dials, and explicit Design Anti-Goals.
- Never self-answer open UX decisions. Skip grilling **only** on explicit user opt-out (`grill_status: user-opted-out`).

### 4. Author or Update Repo-Root `DESIGN.md` & Confirm (`⏸`)

- Scaffold repo-root `DESIGN.md` from [`templates/DESIGN.md`](../../../templates/DESIGN.md) with `status: approved` (after confirmation) and `grill_status: completed | user-opted-out`.
- Populate every section with concrete, product-specific decisions: Visual Direction, **UX Architecture & Page Composition Grammar** (Card Discipline + Page Archetype Map), **Navigation, Chrome & Footer Architecture**, Color Tokens (WCAG AA verified), Typography, Layout/Radii/Elevation, Motion & States, **Design Anti-Goals**, and Anti-Slop Rejection Gate.
- **Pause and present `DESIGN.md` for explicit user approval** before component implementation.

### 5. Enforce Read-First Discipline & Anti-Generic Review

- Before creating, styling, or editing any web/mobile screen, layout, or component:
  1. **Read repo-root `DESIGN.md` first** — follow its layout grammar, chrome rules, anti-goals, and semantic tokens strictly.
  2. **If `DESIGN.md` is missing or unapproved**, stop and run Steps 1–4 instead of improvising styles or generic templates.
  3. **Audit finished UI** against `DESIGN.md`, [`design-grill-and-ux.md`](./references/design-grill-and-ux.md), and resolved canonical sources; report improvements in a concise `Before | After | Why` table.

## Quality Gates

- Mood board pre-requisite verified (or explicit opt-in recorded) and Design Grill completed (`grill_status: completed | user-opted-out`).
- Canonical upstream sources resolved cleanly without stale paraphrased clones.
- Repo-root `DESIGN.md` defines explicit page layout grammar, Card Discipline, navigation/footer policy, Design Anti-Goals, and semantic tokens.
- Zero generic AI UX clichés (card soup, boilerplate 4-column footers/navbars, raw `#0000FF`/`blue-500`, purple-gradient heroes, neon glows, emojis as icons, missing focus rings, or `>300ms`/`ease-in`/`scale(0)` motion).
