# Craft Pillar: `ui-ux-pro-max` (Design Intelligence, `DESIGN.md` Contract & Quality Audits)

Systematic design-system architecture and priority UX verification rules ensuring every screen stays consistent, accessible, and fast.

## 1. Design Profile & Dials (Before Token Generation)

Derive and lock these parameters in repo-root `DESIGN.md` Section 1 from the user's mood board and product domain:

- **Product Archetype:** Map visual density and tone to the domain (e.g., dense crisp tables for analytics/devtools; calm spacious flows for fintech/health; tactile expressive surfaces for consumer mobile).
- **Four Design Dials:**
  1. **Visual Variance:** `Restrained` | `Balanced` | `Expressive`
  2. **Motion Intensity:** `Minimal` | `Purposeful` | `Tactile Spring`
  3. **Information Density:** `Compact` | `Comfortable` | `Airy`
  4. **Corner Character:** `Sharp (2–4px)` | `Soft Technical (6–10px)` | `Organic (12–20px)`
- **Single Source of Truth:** Every color, font size, spacing token, radius, shadow, and motion preset lives in repo-root `DESIGN.md` and maps 1:1 to CSS custom properties / Tailwind `@theme` / mobile theme tokens.

## 2. Priority UX Verification Order

Audit every component and screen in strict priority order (never sacrifice higher priorities for visual flair):

1. **Accessibility (Critical):**
   - Text contrast **≥ 4.5:1** (normal) and **≥ 3:1** (large ≥ 24px / UI borders & icons) in both Light and Dark modes.
   - Keyboard-navigable controls with visible `:focus-visible` rings (`outline: none` without a high-contrast replacement is forbidden).
   - Semantic HTML / native accessibility roles, visible form labels (placeholders never replace labels), and explicit `aria-label` / `accessibilityLabel` on icon-only controls.
   - Never communicate status by color alone — pair with text labels or icons.
2. **Touch & Responsive Ergonomics (Critical):**
   - Mobile-first base styles; no horizontal overflow on `320px–390px` viewports.
   - Minimum `44×44px` (`44pt` iOS / `48dp` Android) interactive hit targets with adequate spacing between destructive and safe actions.
3. **Performance & Layout Stability (High):**
   - Target `CLS < 0.1`: reserve explicit dimensions or `aspect-ratio` on all images, embeds, skeletons, and async slots.
   - Lazy-load below-the-fold media; keep transitions GPU-composited (`transform`, `opacity`).
4. **Iconography & Visual Hygiene (High):**
   - Strictly vector SVG icons (Lucide, Phosphor, SF Symbols, custom SVGs) from **one** icon family with uniform optical sizing and stroke weight.
   - **Never use raw emojis as UI icons** in navigation, buttons, alerts, or feature lists.
5. **Cross-Screen Consistency (Medium):**
   - Verify reused components (buttons, inputs, cards, dialogs, sheets, empty states) consume identical `DESIGN.md` tokens and interaction patterns across every route and platform.

## 3. Anti-Pattern Hard Rejections

- Hardcoded hex/RGB values or arbitrary pixel sizes outside `DESIGN.md`.
- Icon-only buttons without accessible names or hover tooltips.
- Uncontrolled fixed pixel container widths that clip or break on narrow/mobile screens.
- Mixing flat utilitarian surfaces with random heavy skeuomorphic shadows or conflicting corner radii.
