# Craft Pillar: `emil-design-eng` (Motion, Tactile Polish & Micro-Interactions)

Distilled design-engineering principles focused on making interfaces feel fast, physical, interruptible, and alive—never sluggish or decorative.

## 1. The Animation Decision Framework

Before adding motion to any element, evaluate **interaction frequency** and **spatial purpose**:

- **Never animate high-frequency routine actions** (typing, command-palette key navigation, rapid checkbox toggling, keyboard shortcuts) — speed beats spectacle.
- **Animate only to:** preserve spatial continuity, clarify cause-and-effect, mask jarring state cuts, or acknowledge deliberate user gestures.
- **Duration ceiling:** Keep standard UI transitions **under `300ms`** (`120–160ms` for hover/press/tooltips, `180–240ms` for popovers/dropdowns, `240–280ms` for modals/sheets).

## 2. Easing & Entrance Discipline

- **Default to strong custom `ease-out`** for entering elements (`cubic-bezier(0.22, 1, 0.36, 1)`) so motion responds immediately and settles gracefully.
- **Use `ease-in-out`** (`cubic-bezier(0.65, 0, 0.35, 1)`) only for elements already on screen that move or morph between states.
- **Never use `ease-in` on UI entrances** — slow starts make the interface feel laggy and unresponsive.
- **Never scale from `scale(0)`** — nothing in the physical world appears from zero volume; enter popovers/menus/modals from `scale(0.95–0.97)` + `opacity: 0`.
- **Use subtle blur (`filter: blur(2px–4px)`) sparingly** to soften abrupt cross-fades between mismatched state transitions when helpful, clearing to `blur(0)`.

## 3. Component Craft Rules

- **Tactile button response:** Give clickable buttons a subtle pressed feedback (`active:scale-[0.97]` or `0.98`) so clicks register immediately with zero perceived latency.
- **Origin-aware popovers & menus:** Set `transform-origin` dynamically to the trigger's anchor corner/edge so menus grow out of the button that opened them, never from screen center.
- **Interruptible transitions over keyframes:** Prefer CSS transitions or physics springs over `@keyframes` so reversing mid-flight (e.g., rapid hover out or closing a sheet early) smoothly redirects without snapping.
- **Modern CSS enter transitions:** Use `@starting-style` (with progressive fallback) when animating newly mounted elements (`display: none` → visible) via CSS transitions.
- **Smart tooltip cadence:** Apply an initial hover delay (`~300–400ms`) so accidental pointer sweeps don't spam tooltips, then **skip the delay** (`0ms`) when moving directly to an adjacent tooltip within a warm window.
- **Never shift layout on hover/focus:** Use `transform`, `opacity`, `background-color`, and `box-shadow`—never animate `width`, `height`, `padding`, `margin`, or `font-weight` changes that cause reflow jitter.

## 4. Springs & Gestures

- Use physics springs (`stiffness`, `damping`, `mass`) for draggable sheets, drawers, swipe-to-dismiss cards, and segmented controls so release velocity carries naturally into settlement.
- Always honor `@media (prefers-reduced-motion: reduce)` (web) and `Reduce Motion` (iOS/Android), swapping spatial travel for crisp opacity fades or instant cuts.

## 5. Structured Review Format

When auditing or refining existing UI code, present concrete improvements in a concise table:

| Element / Area         | Before                   | After                           | Why                                            |
| ---------------------- | ------------------------ | ------------------------------- | ---------------------------------------------- |
| `<component/selector>` | `<current anti-pattern>` | `<exact token/curve/state fix>` | `<perceived speed / spatial / tactile reason>` |
