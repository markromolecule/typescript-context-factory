---
project: "{{project_name}}"
slug: "{{project_slug}}"
updated: "{{date}}"
platforms: ["web", "mobile"]
owner: "ui-ux-agent"
craft_pillars: [emil-design-eng, apple-design, better-ui, ui-ux-pro-max]
---

# Design System: {{project_name}}

> **MANDATORY AI CONTRACT:** Read this file before editing any UI component, layout, or stylesheet. Use declared semantic tokens exclusively; never invent ad-hoc hex colors, magic spacing, or unapproved fonts—propose missing tokens here first.

## 1. Mood Board & Visual Direction

| Field                  | Value                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------- |
| **Mood Board Source**  | `<!-- docs/design/moodboard/, Figma URL, or "Explicit opt-in brief" -->`                        |
| **Product / Surface**  | `<!-- e.g., B2B SaaS Web + Expo Mobile -->`                                                     |
| **Aesthetic & Motifs** | `<!-- 3–5 adjectives + hairline borders, warm stone, tabular data, etc. -->`                    |
| **Design Dials**       | Variance: `Balanced` · Motion: `Purposeful` · Density: `Comfortable` · Corners: `Soft (6–10px)` |

## 2. Color Tokens (Primitive → Semantic → Component)

> Minimum contrast: **4.5:1** body text, **3:1** large text/UI controls (WCAG AA). Prefer deep slate over pure `#000000` in dark mode.

| Semantic Token           | Light Mode         | Dark Mode                | Usage                                    |
| ------------------------ | ------------------ | ------------------------ | ---------------------------------------- |
| `--color-bg-canvas`      | `#FAFAFA`          | `#0F1115`                | App viewport / screen background         |
| `--color-bg-surface`     | `#FFFFFF`          | `#18181B`                | Primary cards, sheets, dialogs           |
| `--color-bg-elevated`    | `#FFFFFF`          | `#27272A`                | Popovers, dropdowns, floating bars       |
| `--color-bg-subtle`      | `#F4F4F5`          | `#1F2229`                | Wells, hover fills, input backgrounds    |
| `--color-text-primary`   | `#18181B`          | `#F4F4F6`                | Headings, body copy (≥ 4.5:1)            |
| `--color-text-secondary` | `#71717A`          | `#A1A1AA`                | Supporting text, metadata (≥ 4.5:1)      |
| `--color-border-subtle`  | `rgba(0,0,0,0.08)` | `rgba(255,255,255,0.09)` | Hairline borders, dividers               |
| `--color-border-strong`  | `rgba(0,0,0,0.16)` | `rgba(255,255,255,0.18)` | Input borders, active focus containers   |
| `--color-accent-primary` | `<!-- #HEX -->`    | `<!-- #HEX -->`          | Primary CTA, active indicator, ring      |
| `--color-status-success` | `#15803D`          | `#4ADE80`                | Positive status (pair with icon/label)   |
| `--color-status-warning` | `#B45309`          | `#FBBF24`                | Warning status (pair with icon/label)    |
| `--color-status-danger`  | `#B91C1C`          | `#F87171`                | Error/destructive (pair with icon/label) |

## 3. Typography & Numeric Precision

- **Stacks:** Display/Body `<!-- e.g., Inter, -apple-system, sans-serif -->` (mobile: SF Pro / Roboto); Mono `"JetBrains Mono", Menlo, monospace`.
- **Scale:** `display-lg` `40px/1.1` (700, `-0.025em`) · `heading-xl` `30px/1.15` (600) · `heading-md` `20px/1.25` (600) · `body-md` `15px/1.55` (≥ 16px on mobile inputs) · `body-sm` `13px/1.45` · `caption` `12px/1.35`.
- **Rules:** Body measure `60–75ch`; `tabular-nums` on prices/counters/tables; respect OS font scaling (`allowFontScaling: true`).

## 4. Layout, Spacing, Radii & Elevation

- **4px/8px Grid:** `--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-12` (`48px`).
- **Breakpoints & Mobile:** Mobile `< 640px` (1-col, `16px` gutter, ≥ 44×44pt / 48×48dp targets, `env(safe-area-inset-*)`) · Tablet `640–1023px` · Desktop `≥ 1024px` (max `1200–1360px`).
- **Concentric Radii (`apple-design`):** `outerRadius = innerRadius + padding` — `xs: 4px`, `sm: 6px`, `md: 10px`, `lg: 16px`, `xl: 24px`, `full: 9999px`.
- **Elevation (`better-ui`):** Hairline translucent borders + layered ambient/contact shadows (`--shadow-xs/sm/lg`), never heavy raw `shadow-md`.

## 5. Motion, States & Media (`emil-design-eng` + `ui-ux-pro-max`)

- **Motion Tokens:** `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-fast: 140ms`, `--duration-base: 220ms`, `--duration-sheet: 280ms`, `--spring-snappy: stiffness 420 / damping 32`.
- **Motion Rules:** Never `ease-in` or `scale(0)` on UI entrances (use `scale(0.95)` + `opacity: 0` from trigger `transform-origin`); animate GPU-only properties (`transform`, `opacity`); honor `prefers-reduced-motion`.
- **Component States:** Explicitly implement `Default`, `Hover` (140ms), `Active` (`scale(0.97–0.98)`), `Focus-Visible` (`2px solid var(--color-accent-primary)`), `Disabled`, `Loading` (skeletons), and `Empty/Error` (clear recovery action).
- **Icons & Stability:** Consistent vector SVGs (`16/20/24px`, never emojis); explicit `width`/`height`/`aspect-ratio` (`CLS < 0.1`); `aria-label` on icon-only controls.

## 6. Anti-Slop Rejection Gate & Platform Mapping

- [ ] Zero AI clichés (no untouched `#0000FF`/`blue-500`, purple-gradient heroes, neon button glows, or plain `rounded-lg shadow-md` cards).
- [ ] Zero sluggish/looping motion (> 300ms UI transitions, `ease-in`, `scale(0)`), zero missing focus rings, WCAG AA contrast ≥ 4.5:1.
- [ ] Zero hardcoded hex/spacing/radii outside tokens; mirror into Web CSS (`:root` / `@theme`) and Mobile (`theme/tokens.ts` + `SafeAreaView` + `Haptics`).
