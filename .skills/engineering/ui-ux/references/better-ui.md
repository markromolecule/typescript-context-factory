# Craft Pillar: `better-ui` (Micro-Details, Visual Polish & Anti-Slop Discipline)

Concrete visual craftsmanship standards that eliminate the generic "AI template" look and elevate everyday components to production quality.

## 1. Eliminating Generic AI Slop

Reject these common LLM defaults on sight:

- **Default blue/purple SaaS clichés:** No untouched Tailwind `blue-500`, `indigo-600`, or purple-to-cyan gradient hero cards unless explicitly grounded in the user's mood board.
- **Box-in-a-box card soup:** Stop wrapping every paragraph or metric in `bg-white rounded-lg shadow-md p-6`. Use typographic hierarchy, subtle surface stepping, or hairline dividers instead.
- **Decorative badges & glow spam:** Avoid meaningless pill tags on every heading, glowing drop shadows on CTAs, or excessive floating gradient blobs.

## 2. Borders, Shadows & Surface Craft

- **Hairline translucent borders:** Prefer `rgba(0, 0, 0, 0.08)` (light) / `rgba(255, 255, 255, 0.09)` (dark) over opaque gray hex borders; translucent borders blend cleanly across varying backgrounds.
- **Layered elevation shadows:** Combine a tight contact shadow + soft ambient shadow + optional 1px hairline ring (`0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.04)`) instead of a single muddy blur.
- **Intentional surface stepping:** Limit surfaces to 3 clear tiers (`canvas` → `surface` → `elevated`) so hierarchy reads instantaneously without visual noise.

## 3. Typographic Micro-Details

- **Tight display tracking:** Pull large headings (`≥ 24px`) slightly tighter (`-0.02em` to `-0.025em`) and use `text-wrap: balance` to prevent lonely orphan words.
- **Readable body measure:** Constrain prose columns to `60–75ch` (`text-wrap: pretty`) with comfortable `1.5–1.6` line-height.
- **Tabular numbers everywhere data changes:** Apply `font-variant-numeric: tabular-nums` on tables, metrics, counters, timestamps, and prices so columns align vertically and live updates don't jitter.
- **Weight contrast over color noise:** Establish hierarchy primarily through size, weight (`600/700` vs `400`), and two ink tones (`primary` vs `secondary`), not rainbow colors.

## 4. Complete Interactive States & Layout Rhythm

- **Every interactive control needs 5 explicit states:** `default`, `hover`, `active/pressed`, `focus-visible`, and `disabled` (plus `loading` / `error` where async or validated).
- **Strict 4px/8px spatial rhythm:** All padding, gaps, and margins snap to `DESIGN.md` spacing tokens; internal element padding must always be smaller than or equal to external separation between sibling groups (proximity law).
- **Empty, skeleton, and error polish:** Design empty states with clear explanation + one next action; match skeleton geometry closely to real content to prevent layout snaps; keep feedback local to the triggering action.
