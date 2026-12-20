---
project: "{{project_name}}"
slug: "{{project_slug}}"
updated: "{{date}}"
platforms: ["web", "mobile"]
owner: "ui-ux-agent"
craft_pillars:
  - emil-design-eng
  - apple-design
  - better-ui
  - ui-ux-pro-max
---

# Design System: {{project_name}}

> **MANDATORY AI ENFORCEMENT CONTRACT (READ FIRST)**
> Every AI agent creating, styling, or modifying any web or mobile UI component, screen, layout, or stylesheet **MUST** read this file in full before writing code.
>
> 1. **Tokens only:** Never hardcode ad-hoc hex colors, arbitrary pixel spacing, raw border radii, default CSS easing, or unapproved fonts—use the semantic tokens below.
> 2. **No silent invention:** If a needed token, surface, or component state is missing, pause and propose adding it to `DESIGN.md` instead of improvising one-off styles.
> 3. **Anti-slop gate:** Verify every component against Section 9 (`emil-design-eng`, `apple-design`, `better-ui`, `ui-ux-pro-max`) before finishing.

---

## 1. Mood Board Traceability & Visual Direction

> Generated only after auditing the user's mood board assets (`docs/design/moodboard/`, `design/moodboard/`, Figma links, or provided visual references).

| Field                 | Value                                                                            |
| --------------------- | -------------------------------------------------------------------------------- |
| **Mood Board Source** | `<!-- path(s), Figma URL(s), or "Explicit opt-in brief (no mood board)" -->`     |
| **Product Type**      | `<!-- e.g., B2B SaaS Workspace / Consumer Mobile App / Fintech / Editorial -->`  |
| **Target Platforms**  | `<!-- Web (Next.js/React/Tailwind) / Mobile (Expo/React Native/iOS/Android) -->` |
| **Aesthetic Profile** | `<!-- 3–5 concrete adjectives derived from mood board -->`                       |
| **Signature Motifs**  | `<!-- e.g., hairline borders, crisp tabular data, warm stone neutrals -->`       |

### Design Dials (`ui-ux-pro-max`)

- **Visual Variance:** `<!-- Restrained | Balanced | Expressive -->`
- **Motion Intensity:** `<!-- Minimal | Purposeful (Default) | Tactile Spring -->`
- **Information Density:** `<!-- Compact | Comfortable (Default) | Airy -->`
- **Corner Character:** `<!-- Sharp (2–4px) | Soft Technical (6–10px) | Organic (12–20px) -->`

---

## 2. Color System & Token Layers

> Structure colors strictly as **Primitive → Semantic → Component**. Minimum contrast: **4.5:1** normal text, **3:1** large text (≥ 24px / 18pt) and UI controls (WCAG AA). Prefer deep charcoal/slate over pure `#000000` in dark mode.

### 2.1 Brand & Neutral Primitives

| Primitive Token | Hex / OKLCH Value | Role / Note                             |
| --------------- | ----------------- | --------------------------------------- |
| `--neutral-0`   | `#FFFFFF`         | Pure white (surfaces / light elevation) |
| `--neutral-50`  | `#FAFAFA`         | Subtle canvas tint                      |
| `--neutral-100` | `#F4F4F5`         | Secondary surface / subtle hover fill   |
| `--neutral-200` | `#E4E4E7`         | Hairline border (light mode)            |
| `--neutral-500` | `#71717A`         | Muted text / secondary icons            |
| `--neutral-800` | `#27272A`         | Dark surface / elevated dark panel      |
| `--neutral-900` | `#18181B`         | Primary ink (light) / elevated canvas   |
| `--neutral-950` | `#0F1115`         | Deep slate canvas (dark mode base)      |
| `--accent-500`  | `<!-- #HEX -->`   | Curated primary brand accent            |
| `--accent-600`  | `<!-- #HEX -->`   | Accent hover / pressed state            |

### 2.2 Semantic Tokens (Light & Dark)

| Semantic Token           | Light Mode           | Dark Mode                | Usage                                    |
| ------------------------ | -------------------- | ------------------------ | ---------------------------------------- |
| `--color-bg-canvas`      | `var(--neutral-50)`  | `var(--neutral-950)`     | App viewport / screen background         |
| `--color-bg-surface`     | `var(--neutral-0)`   | `var(--neutral-900)`     | Primary cards, sheets, dialogs           |
| `--color-bg-elevated`    | `var(--neutral-0)`   | `var(--neutral-800)`     | Popovers, dropdowns, floating bars       |
| `--color-bg-subtle`      | `var(--neutral-100)` | `#1F2229`                | Tinted wells, hover fills, input fills   |
| `--color-text-primary`   | `var(--neutral-900)` | `#F4F4F6`                | Headings, primary body copy (≥ 4.5:1)    |
| `--color-text-secondary` | `var(--neutral-500)` | `#A1A1AA`                | Supporting text, metadata (≥ 4.5:1)      |
| `--color-text-on-accent` | `#FFFFFF`            | `#FFFFFF`                | Text/icons on `--color-accent-primary`   |
| `--color-border-subtle`  | `rgba(0,0,0,0.08)`   | `rgba(255,255,255,0.09)` | Hairline dividers, card borders          |
| `--color-border-strong`  | `rgba(0,0,0,0.16)`   | `rgba(255,255,255,0.18)` | Interactive input borders, focus         |
| `--color-accent-primary` | `var(--accent-500)`  | `var(--accent-500)`      | Primary CTA, active indicators, ring     |
| `--color-status-success` | `#15803D`            | `#4ADE80`                | Positive states (pair with icon/label)   |
| `--color-status-warning` | `#B45309`            | `#FBBF24`                | Caution states (pair with icon/label)    |
| `--color-status-danger`  | `#B91C1C`            | `#F87171`                | Destructive/error (pair with icon/label) |
| `--color-status-info`    | `#0369A1`            | `#38BDF8`                | Informational states (pair with label)   |

---

## 3. Typography System

### 3.1 Font Stacks

| Role               | Web Font Stack                                                          | Mobile Font Stack (iOS / Android)     | Weights  | OpenType / Rendering                       |
| ------------------ | ----------------------------------------------------------------------- | ------------------------------------- | -------- | ------------------------------------------ |
| **Display**        | `<!-- e.g., "Plus Jakarta Sans", -apple-system, sans-serif -->`         | `SF Pro Display / Roboto` (or custom) | 600, 700 | `text-wrap: balance`; tight tracking       |
| **Body**           | `<!-- e.g., "Inter", -apple-system, BlinkMacSystemFont, sans-serif -->` | `SF Pro Text / Roboto` (or custom)    | 400, 500 | `60–75ch` max measure; `text-wrap: pretty` |
| **Interactive/UI** | Same as Body                                                            | Same as Body                          | 500, 600 | Crisp labels; never thin weight on CTAs    |
| **Mono / Data**    | `"JetBrains Mono", "SFMono-Regular", Menlo, monospace`                  | `SF Mono / Roboto Mono`               | 400, 500 | `font-variant-numeric: tabular-nums`       |

### 3.2 Modular Type Scale

| Token        | Size (Web / Mobile) | Line Height | Weight | Tracking   | Usage                                                           |
| ------------ | ------------------- | ----------- | ------ | ---------- | --------------------------------------------------------------- |
| `display-lg` | `40px` / `34pt`     | `1.1`       | `700`  | `-0.025em` | Hero titles (never thin/light weights)                          |
| `heading-xl` | `30px` / `28pt`     | `1.15`      | `600`  | `-0.02em`  | Page headers                                                    |
| `heading-md` | `20px` / `20pt`     | `1.25`      | `600`  | `-0.015em` | Section titles, dialog titles                                   |
| `heading-sm` | `16px` / `17pt`     | `1.3`       | `600`  | `-0.01em`  | Card titles, group labels                                       |
| `body-md`    | `15px` / `16pt`     | `1.55`      | `400`  | `0`        | Primary body copy (≥ 16px on mobile inputs to prevent iOS zoom) |
| `body-sm`    | `13px` / `14pt`     | `1.45`      | `400`  | `0`        | Secondary copy, table cells, helpers                            |
| `caption`    | `12px` / `12pt`     | `1.35`      | `500`  | `+0.02em`  | Metadata, timestamps, uppercase kickers (`+0.06em`)             |

- **Mobile Accessibility:** Respect iOS Dynamic Type and Android font scaling (`allowFontScaling: true`); never clip scaled text inside fixed-height containers.
- **Numeric Precision:** Apply `font-variant-numeric: tabular-nums` to prices, counters, timers, badges, and table columns so digits never jitter.

---

## 4. Spacing, Layout & Responsive / Mobile Ergonomics

### 4.1 4px / 8px Spacing Scale

| Token        | Value  | Common Usage                                     |
| ------------ | ------ | ------------------------------------------------ |
| `--space-1`  | `4px`  | Tight icon-label gap, badge padding              |
| `--space-2`  | `8px`  | Compact control gap, inline item spacing         |
| `--space-3`  | `12px` | Input horizontal padding, small card gap         |
| `--space-4`  | `16px` | Standard mobile screen gutter, default stack gap |
| `--space-6`  | `24px` | Card internal padding, desktop grid gutter       |
| `--space-8`  | `32px` | Section vertical separation                      |
| `--space-12` | `48px` | Major page section rhythm                        |

### 4.2 Breakpoints & Mobile Ergonomics

| Surface / Tier | Width / Rule                             | Layout & Ergonomics Contract                                                                                           |
| -------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Mobile**     | `< 640px` / native handheld              | Single column, `16px` gutter, primary actions in thumb zone, **≥ 44×44pt** (iOS) / **≥ 48×48dp** (Android) hit targets |
| **Tablet**     | `640px – 1023px`                         | 2-column adaptive grid, `20–24px` gutter, split-view / sheet ergonomics                                                |
| **Desktop**    | `≥ 1024px`                               | Constrained max-width (`1200–1360px`), 12-column CSS Grid, `24px` gutter                                               |
| **Safe Areas** | iOS notch / Dynamic Island / gesture bar | Always pad fixed headers, tab bars, and sheets with `env(safe-area-inset-*)` / `SafeAreaView`                          |
| **Keyboards**  | Mobile virtual keyboard                  | Keep active input & primary submit visible; scroll sheet body, never the background page                               |

---

## 5. Shape, Radii, Elevation & Materials

### 5.1 Concentric Border Radii (`apple-design`)

> **Concentric Rule:** Nested elements must satisfy `outerRadius = innerRadius + padding` so curves feel optically parallel (e.g., `16px` card with `8px` padding wraps an `8px` inner button/media).

| Token           | Value    | Usage                                     |
| --------------- | -------- | ----------------------------------------- |
| `--radius-xs`   | `4px`    | Micro badges, keyboard keycaps            |
| `--radius-sm`   | `6px`    | Compact buttons, chips, menu items        |
| `--radius-md`   | `10px`   | Standard inputs, buttons, nested elements |
| `--radius-lg`   | `16px`   | Cards, popovers, dialogs                  |
| `--radius-xl`   | `24px`   | Mobile bottom sheets, hero panels         |
| `--radius-full` | `9999px` | Avatars, pills, segmented toggles         |

### 5.2 Elevation, Borders & Translucent Materials

- **Hairline Borders (`better-ui`):** Prefer subtle translucent borders (`1px solid var(--color-border-subtle)`) + layered ambient/contact shadows over heavy gray outlines or raw `shadow-md`.
- **Shadow Scale:**
  - `--shadow-xs`: `0 1px 1px rgba(0,0,0,0.04), 0 0 0 1px var(--color-border-subtle)` (subtle tactile controls)
  - `--shadow-sm`: `0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)` (cards, resting elevation)
  - `--shadow-lg`: `0 8px 24px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.06), 0 0 0 1px var(--color-border-subtle)` (popovers, modals)
- **Glass / Translucent Surface (optional per mood board):** `backdrop-filter: blur(16px) saturate(160%)` with high-contrast scrim fallback so text remains ≥ 4.5:1 over busy content.

---

## 6. Motion, Springs & Micro-Interactions (`emil-design-eng` + `apple-design`)

> **Frequency Rule:** High-frequency actions (typing, switching tabs, toggling checkboxes, hover states) must be instant or ultra-snappy (`≤ 150ms`). Never add decorative looping animations.

| Motion Token       | Value / Physics                          | Usage                                           |
| ------------------ | ---------------------------------------- | ----------------------------------------------- |
| `--ease-out`       | `cubic-bezier(0.22, 1, 0.36, 1)`         | Entrances, popovers, drawers, sheets            |
| `--ease-in-out`    | `cubic-bezier(0.65, 0, 0.35, 1)`         | On-screen state morphs, layout shifts           |
| `--duration-fast`  | `140ms`                                  | Hover, press feedback, tooltip reveal           |
| `--duration-base`  | `220ms`                                  | Popovers, dropdowns, accordion reveals (<300ms) |
| `--duration-sheet` | `280ms`                                  | Modals, mobile drawers, screen transitions      |
| `--spring-snappy`  | `stiffness: 420, damping: 32, mass: 0.8` | Toggles, segmented controls, tactile gestures   |
| `--spring-smooth`  | `stiffness: 280, damping: 28, mass: 1.0` | Sheets, drag-to-dismiss with velocity handoff   |

### Non-Negotiable Motion Rules

1. **No `ease-in` on UI entrances** (feels sluggish) and **never scale from `scale(0)`** — start popovers/dialogs around `scale(0.95)` + `opacity: 0` from the trigger's `transform-origin`.
2. **Interruptible by default:** Prefer CSS transitions or physics springs over non-interruptible `@keyframes`; use `@starting-style` for smooth CSS enter transitions.
3. **Tooltip ergonomics:** Delay initial tooltip open (`~300–400ms`), then skip delay when moving across adjacent tooltips.
4. **GPU-only properties:** Animate only `transform`, `opacity`, and subtle `filter: blur()` (never `width`, `height`, `top`, `left`, or `margin`).
5. **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` (web) and `AccessibilityInfo.isReduceMotionEnabled` (mobile) by replacing spatial motion with instant/opacity transitions.

---

## 7. Component State Contracts

Every interactive component MUST implement all applicable states explicitly:

| State              | Visual & Behavioral Contract                                                                |
| ------------------ | ------------------------------------------------------------------------------------------- |
| **Default**        | Semantic surface/ink tokens; optical alignment (nudge icons ±1px when visually off-center)  |
| **Hover**          | Subtle background/border shift (`140ms`); no layout jump or neon glow                       |
| **Active / Press** | Subtle tactile response (`transform: scale(0.97–0.98)` on buttons) for immediate feel       |
| **Focus-Visible**  | Mandatory high-contrast focus ring (`2px solid var(--color-accent-primary)`, `2px` offset)  |
| **Disabled**       | Reduced contrast + `aria-disabled` / `disabled`; explain non-obvious reasons in nearby text |
| **Loading**        | Avoid flashing spinners on fast work; preserve layout with representative skeletons         |
| **Empty / Error**  | Explain why in plain user language + provide one clear next recovery action                 |

---

## 8. Iconography, Media & Performance Guardrails (`ui-ux-pro-max`)

- **Icons:** Strictly consistent vector SVG icons (e.g., Lucide, Phosphor, SF Symbols) at fixed optical sizes (`16px`, `20px`, `24px`) with matching stroke weight (`1.5–1.75px`). **Never use raw emojis as UI icons.**
- **Layout Stability (`CLS < 0.1`):** Declare explicit `width`/`height` or `aspect-ratio` on all images, avatars, and media placeholders.
- **Accessible Names:** Every icon-only button requires an explicit `aria-label` / `accessibilityLabel` and tooltip (desktop).

---

## 9. Anti-Slop Rejection Checklist (4-Pillar Gate)

Before marking any UI task complete, reject and fix any of the following:

- [ ] **No generic AI palette:** Zero raw `#0000FF`, untouched Tailwind `blue-500` / purple-gradient hero clichés, or neon glowing buttons.
- [ ] **No generic template cards:** No plain white `rounded-lg shadow-md` boxes with arbitrary padding and no typographic/border hierarchy.
- [ ] **No sluggish/broken motion:** No UI transitions > 300ms (unless spring gesture), no `ease-in` entrances, no `scale(0)` pop-ins, no uninterruptible loops.
- [ ] **No accessibility regressions:** Contrast ≥ 4.5:1, visible keyboard focus rings (`outline: none` without replacement is forbidden), mobile hit targets ≥ 44×44pt, no color-only status.
- [ ] **No token drift:** Zero hardcoded hex colors, magic spacing values, or mismatched border radii outside `DESIGN.md`.

---

## 10. Platform Implementation Mapping

- **Web (CSS / Tailwind CSS):** Mirror Section 2–6 tokens into `:root` / `[data-theme="dark"]` CSS custom properties or Tailwind `@theme` tokens (`src/styles/tokens.css`).
- **Mobile (React Native / Expo / NativeWind):** Export matching typed token objects (`theme/tokens.ts`) supporting `useColorScheme()`, `SafeAreaView`, Reanimated springs, and `Haptics` on tactile confirmations.
