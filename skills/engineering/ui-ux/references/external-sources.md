# External Canonical UI/UX Sources & Resolution Router

Never rely on stale paraphrased copies of external design guidelines. Resolve authoritative upstream skills and live documentation in the strict priority order below before authoring `DESIGN.md` or designing/reviewing UI.

## 1. Canonical Sources Registry

| Source                               | Canonical URL                                                      | Local Install Command                                                                          | Primary Domain                                                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apple-design` (`emilkowalski`)      | `https://www.ui-skills.com/skills/emilkowalski/apple-design`       | `npx skills add https://github.com/emilkowalski/skills --skill apple-design`                   | Fluid physical motion, 1:1 direct manipulation, interruptible springs, velocity handoff, spatial continuity, translucent depth, optical typography, restraint               |
| `ui-ux-pro-max` (`nextlevelbuilder`) | `https://www.ui-skills.com/skills/nextlevelbuilder/ui-ux-pro-max`  | `npx skills add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max` | Searchable design intelligence (styles, product palettes & reasoning, font pairings, UX guidelines, icons, charts, stacks), Master + Overrides design systems, Design Dials |
| **Apple HIG (Live Markdown)**        | `https://developer.apple.com/design/human-interface-guidelines.md` | Live DocC Markdown (fetch specific `.md` topic URLs on demand)                                 | Platform clarity & deference, layout adaptation, navigation & search, materials, color/accessibility, typography, native mobile/desktop ergonomics                          |

## 2. Deterministic Resolution Order

Follow steps 1 → 3 in order; stop as soon as you have verified upstream guidance for the task at hand:

1. **Check locally installed upstream skills first (highest fidelity):**
   - Look for `apple-design/SKILL.md` and `ui-ux-pro-max/SKILL.md` in host skill directories (`.agents/skills/`, `.claude/skills/`, `.cursor/skills/`, `~/.agents/skills/`, `~/.claude/skills/`).
   - When `ui-ux-pro-max` is installed locally, run its bundled local search CLI to query domain-matched palettes, font pairings, UI styles, UX guidelines, and stack rules before proposing tokens.
   - When `apple-design` is installed locally, read its relevant sections for gesture/sheet physics, springs, materials, and optical typography.
2. **Fetch live canonical sources on demand (when online):**
   - **Apple HIG topic routing:** Fetch **only** the specific `.md` topic page needed (never scrape the entire HIG):
     - Hierarchy, deference & layout: `.../human-interface-guidelines/design-principles.md`, `.../layout.md`
     - Navigation, sidebars, tabs & search: `.../human-interface-guidelines/navigation-and-search.md`, `.../patterns.md`
     - Color, contrast & accessibility: `.../human-interface-guidelines/color.md`, `.../accessibility.md`
     - Typography & dynamic scaling: `.../human-interface-guidelines/typography.md`
     - Materials, translucency & depth: `.../human-interface-guidelines/materials.md`
     - Motion, gestures & components: `.../human-interface-guidelines/motion.md`, `.../components.md`
   - **Missing upstream skill:** If `apple-design` or `ui-ux-pro-max` is not installed locally, consult its canonical `ui-skills.com` page (when online) and offer the exact `npx skills add` install command above so the host repo gains full offline + CLI access.
3. **Offline / air-gapped non-negotiable floor (fallback only):**
   - Explicitly note which upstream source could not be loaded and print the install command(s) for later.
   - Never silently fall back to generic Tailwind defaults or AI slop—enforce the minimum craft floor below alongside [`design-grill-and-ux.md`](./design-grill-and-ux.md):
     - **Accessibility:** WCAG AA contrast (≥ 4.5:1 body, ≥ 3:1 large/UI), semantic landmarks/roles, visible `:focus-visible` rings, non-color status cues.
     - **Ergonomics:** Mobile-first base styles, no horizontal overflow at `320–390px`, ≥ 44×44pt (iOS) / ≥ 48×48dp (Android) tap targets, safe-area insets, ≥ 16px mobile inputs.
     - **Visual & Stability Hygiene:** Semantic `DESIGN.md` tokens only (zero hardcoded hex/magic spacing), single vector SVG icon family (zero emojis as icons), explicit media dimensions (`CLS < 0.1`).
     - **Motion Floor:** GPU-composited (`transform`, `opacity`), `< 300ms` standard UI transitions, custom `ease-out` or springs (never `ease-in` or `scale(0)`), full `prefers-reduced-motion` support.
