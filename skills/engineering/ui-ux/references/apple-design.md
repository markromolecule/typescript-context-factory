# Craft Pillar: `apple-design` (HIG Clarity, Physics & Spatial Precision)

Distilled Apple Human Interface Guidelines and native-caliber design engineering standards for web and mobile surfaces.

## 1. Visual Hierarchy & Deference

- **Content first, chrome second:** Let primary user content command attention; keep navigation bars, toolbars, and inspectors restrained and quiet.
- **One clear primary action per surface:** Never put two competing solid primary buttons side-by-side in a card, dialog, or bottom bar.
- **Generous breathing room:** Use whitespace and alignment to group related controls before adding boxes, dividers, or heavy card borders.

## 2. Concentric Geometry & Optical Alignment

- **Concentric radii formula:** Nested rounded shapes MUST satisfy `outerRadius = innerRadius + padding` (e.g., `16px` outer card + `8px` padding → `8px` inner media/button; `24px` sheet + `12px` padding → `12px` inner card).
- **Optical over mathematical alignment:** Visually asymmetric glyphs (play triangles, chevrons, leading icons inside pill buttons) should be nudged optically (`±1–2px`) rather than naively centered by bounding box.
- **Consistent stroke & corner harmony:** Pair rounded corners with proportional icon stroke weights (`1.5–1.75px`) and aligned cap/join styles.

## 3. Physics, Direct Manipulation & Continuity

- **1:1 gesture tracking:** Dragging a bottom sheet, drawer, carousel, or swipe action must track the user's finger/pointer 1:1 with rubber-band resistance past bounds.
- **Velocity handoff:** When releasing a gesture, project momentum into a critically damped spring (`damping` high enough to avoid cartoon bounce) so deceleration feels natural.
- **Spatial continuity:** Transitions should reinforce where content lives (sheets rise from bottom edge; drill-downs push horizontally; detail modals expand smoothly from their source item).

## 4. Materials, Depth & Dark Mode

- **Layered depth:** Separate floating surfaces (tab bars, popovers, command bars) with subtle translucent blur (`backdrop-filter: blur(16px) saturate(160%)`), inner highlight/hairline border, and soft ambient shadow—always verified for ≥ 4.5:1 text contrast over dynamic backgrounds.
- **Elevated dark mode:** In dark mode, raise elevated surfaces slightly lighter than the base canvas (never invert shadows blindly) and avoid harsh `#000000` + `#FFFFFF` glare unless intentionally high-contrast OLED black with softened ink (`#F4F4F6`).

## 5. Web & Mobile Ergonomics

- **Touch targets:** Enforce **≥ 44×44pt** (iOS) / **≥ 48×48dp** (Android) interactive hit areas; expand hit slop invisibly when compact icons sit in dense toolbars.
- **Safe areas & keyboards:** Respect `env(safe-area-inset-*)` / `SafeAreaView` for notches, Dynamic Island, and home indicators; keep focused inputs and submit actions visible above virtual keyboards.
- **Dynamic Type & scaling:** Allow text to scale smoothly without clipping or overlapping controls; ensure mobile inputs use **≥ 16px** font size on web to avoid unwanted iOS auto-zoom.
- **Haptics (native mobile):** Pair meaningful confirmations, toggles, and destructive warnings with subtle platform haptics—never spam haptics on passive scrolls.
