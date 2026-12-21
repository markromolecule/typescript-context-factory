---
project: "{{project_name}}"
slug: "{{project_slug}}"
updated: "{{date}}"
status: draft # draft | grilling | approved
grill_status: pending # pending | completed | user-opted-out
platforms: ["web", "mobile"]
owner: "ui-ux-agent"
canonical_sources:
  [emilkowalski/apple-design, nextlevelbuilder/ui-ux-pro-max, apple-hig-md]
---

# Design System: {{project_name}}

> **MANDATORY AI CONTRACT:** Read this file before editing any UI screen, layout, component, or stylesheet. If `status !== approved` or `grill_status === pending`, pause and run `/ui-ux` (Mood Board → Design Grill → Approval) first. Enforce both the **UX Architecture** and **Semantic Tokens** below—never invent ad-hoc hex colors, magic spacing, or generic card-soup layouts.

## 1. Mood Board & Visual Direction

| Field                  | Value                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| **Mood Board Source**  | `<!-- docs/design/moodboard/, Figma URL, or "Explicit opt-in brief" -->`                                 |
| **Product Archetype**  | `<!-- e.g., B2B SaaS Workspace (Web + Expo Mobile)                                                       | Editorial | Analytics | Commerce -->` |
| **Aesthetic & Motifs** | `<!-- 3–5 adjectives + hairline dividers, warm stone, tabular data, quiet chrome, etc. -->`              |
| **Design Dials**       | Variance: `Balanced` · Motion: `Purposeful` · Density: `Comfortable` · Corners: `Soft (6–10px)`          |
| **Canonical Sources**  | `apple-design` (`installed\|live\|floor`) · `ui-ux-pro-max` (`installed\|live\|floor`) · Apple HIG `.md` |

## 2. UX Architecture & Page Composition Grammar

- **Default Page Paradigm:** `<!-- e.g., Full-bleed canvas + collapsible inspector | Split-pane master-detail | Editorial 68ch column | Structured data workbench -->`
- **Card Discipline Rule:** Group with **whitespace, alignment, typographic hierarchy, and hairline dividers** first (internal padding ≤ sibling separation). Use cards **only** for discrete, heterogeneous, or clickable peer items—never wrap whole page sections, KPI strips, forms, or prose in generic `rounded-lg shadow-md` boxes.
- **Surface Stepping Limit:** Max 3 tiers (`canvas` → `surface` → `elevated`); avoid nested box-in-a-box containers.

| Core Surface / Route    | Layout Paradigm                                       | Single Primary Action     | Container Strategy (Anti-Card-Soup)                     |
| ----------------------- | ----------------------------------------------------- | ------------------------- | ------------------------------------------------------- |
| `<!-- e.g., /inbox -->` | `<!-- e.g., Split-pane master-detail (320px/1fr) -->` | `<!-- e.g., Compose -->`  | `<!-- Hairline list rows + borderless reading pane -->` |
| `<!-- e.g., /items -->` | `<!-- e.g., Full-bleed table + side drawer -->`       | `<!-- e.g., New Item -->` | `<!-- Hairline stat strip + sticky table header -->`    |

## 3. Navigation, Chrome & Footer Architecture

- **Desktop Shell:** `<!-- e.g., Collapsible 240px sidebar rail + ⌘K command bar | Quiet 52px single-row utility header -->`
- **Mobile Shell:** `<!-- e.g., Native bottom tab bar (≤ 5 items) + sticky contextual header + safe-area insets -->`
- **Header Restraint:** Content starts high in the viewport with quiet, context-aware chrome and at most **one** primary action per surface—never slap a centered 7-link marketing navbar or oversized welcome hero onto an app workspace.
- **Footer Policy:** `<!-- App workspace: None (or 1-line status/shortcut bar) | Public marketing/docs: Compact honest single-tier footer — never a bloated 4-column link farm -->`

## 4. Color Tokens (Primitive → Semantic → Component)

> Minimum contrast: **4.5:1** body text, **3:1** large text/UI controls (WCAG AA). Prefer deep slate over pure `#000000` in dark mode; pair status colors with icons/labels.

| Semantic Token           | Light Mode         | Dark Mode                | Usage                                    |
| ------------------------ | ------------------ | ------------------------ | ---------------------------------------- |
| `--color-bg-canvas`      | `#FAFAFA`          | `#0F1115`                | App viewport / screen background         |
| `--color-bg-surface`     | `#FFFFFF`          | `#18181B`                | Primary panels, sheets, discrete items   |
| `--color-bg-elevated`    | `#FFFFFF`          | `#27272A`                | Popovers, dropdowns, floating toolbars   |
| `--color-bg-subtle`      | `#F4F4F5`          | `#1F2229`                | Wells, hover fills, input backgrounds    |
| `--color-text-primary`   | `#18181B`          | `#F4F4F6`                | Headings, body copy (≥ 4.5:1)            |
| `--color-text-secondary` | `#71717A`          | `#A1A1AA`                | Supporting text, metadata (≥ 4.5:1)      |
| `--color-border-subtle`  | `rgba(0,0,0,0.08)` | `rgba(255,255,255,0.09)` | Hairline borders, section dividers       |
| `--color-border-strong`  | `rgba(0,0,0,0.16)` | `rgba(255,255,255,0.18)` | Input borders, active focus containers   |
| `--color-accent-primary` | `<!-- #HEX -->`    | `<!-- #HEX -->`          | Primary CTA, active indicator, ring      |
| `--color-status-success` | `#15803D`          | `#4ADE80`                | Positive status (pair with icon/label)   |
| `--color-status-warning` | `#B45309`          | `#FBBF24`                | Warning status (pair with icon/label)    |
| `--color-status-danger`  | `#B91C1C`          | `#F87171`                | Error/destructive (pair with icon/label) |

## 5. Typography & Numeric Precision

- **Stacks:** Display/Body `<!-- e.g., Inter, -apple-system, sans-serif -->` (mobile: SF Pro / Roboto); Mono `"JetBrains Mono", Menlo, monospace`.
- **Scale:** `display-lg` `40px/1.1` (700, `-0.025em`) · `heading-xl` `30px/1.15` (600, `-0.02em`) · `heading-md` `20px/1.25` (600) · `body-md` `15px/1.55` (≥ 16px on mobile inputs) · `body-sm` `13px/1.45` · `caption` `12px/1.35`.
- **Rules:** Body measure `60–75ch`; `text-wrap: balance` on headings; `font-variant-numeric: tabular-nums` on prices, counters, tables, and timestamps; respect OS Dynamic Type (`allowFontScaling: true`).

## 6. Spacing, Concentric Radii & Elevation

- **4px/8px Grid:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-12` (`48px`).
- **Breakpoints & Ergonomics:** Mobile `< 640px` (1-col, `16px` gutter, ≥ 44×44pt / 48×48dp tap targets, `env(safe-area-inset-*)`) · Tablet `640–1023px` · Desktop `≥ 1024px` (max `1200–1360px` for editorial; full-bleed for workbenches).
- **Concentric Radii:** `outerRadius = innerRadius + padding` — `xs: 4px`, `sm: 6px`, `md: 10px`, `lg: 16px`, `xl: 24px`, `full: 9999px`; optically align asymmetric glyphs (`±1–2px`).
- **Materials & Elevation:** Hairline translucent borders + layered contact/ambient shadows (`--shadow-xs/sm/lg`) or restrained translucent blur on floating surfaces—never muddy raw `shadow-md`.

## 7. Motion, States & Media

- **Motion Tokens:** `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-fast: 140ms`, `--duration-base: 220ms`, `--duration-sheet: 280ms`, `--spring-snappy: stiffness 420 / damping 32`.
- **Motion Rules:** Never animate routine high-frequency actions; keep UI transitions `< 300ms`; prefer interruptible transitions/springs with gesture velocity handoff; never use `ease-in` or `scale(0)` entrances (`scale(0.95–0.97)` + `opacity: 0` from trigger `transform-origin`); animate GPU-only (`transform`, `opacity`); honor `prefers-reduced-motion`.
- **Component States:** Explicitly implement `Default`, `Hover` (`140ms`), `Active` (`scale(0.97–0.98)`), `Focus-Visible` (`2px solid var(--color-accent-primary)`), `Disabled`, `Loading` (geometry-matched skeletons), `Empty`, and `Error` (clear local recovery).
- **Icons & Stability:** Single vector SVG family (`16/20/24px`, never emojis); explicit `width`/`height`/`aspect-ratio` (`CLS < 0.1`); `aria-label` on icon-only controls.

## 8. Design Anti-Goals & Anti-Slop Rejection Gate

- **Project Design Anti-Goals (Must Never Look Like):**
  - `<!-- e.g., Generic 3-card SaaS dashboard template with purple gradient hero and 4-column boilerplate footer -->`
  - `<!-- e.g., Dense enterprise cockpit cluttered with competing primary CTAs and badge spam -->`
- [ ] Mood board verified (or explicit opt-in) AND interactive Design Grill completed (`grill_status: completed | user-opted-out`).
- [ ] Zero card soup (whitespace/dividers used first), zero generic boilerplate headers/footers, max 1 primary CTA per surface.
- [ ] Zero AI clichés (no untouched `#0000FF`/`blue-500`, purple-gradient heroes, neon glows, decorative heading pills, or emojis as icons).
- [ ] Zero sluggish/non-interruptible motion (`> 300ms`, `ease-in`, `scale(0)`), zero missing `:focus-visible` rings, WCAG AA contrast ≥ 4.5:1.
- [ ] Zero hardcoded hex/spacing/radii outside tokens; mirrored into Web CSS (`:root` / `@theme`) and Mobile (`theme/tokens.ts` + `SafeAreaView` + `Haptics`).
