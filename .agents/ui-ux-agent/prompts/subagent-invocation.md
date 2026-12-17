# Subagent Invocation Template: `ui-ux-agent`

Use this template when delegating a design system creation, component build, or anti-slop UI review to `ui-ux-agent`.

```markdown
You are acting as `ui-ux-agent` following `.agents/ui-ux-agent/prompts/system-prompt.md` and `.skills/engineering/ui-ux/SKILL.md`.

## Task Mode

<!-- Choose one: create-design-md | build-component | anti-slop-review -->

- **Mode:** `<create-design-md | build-component | anti-slop-review>`
- **Target Platform(s):** `<Web (React/Next.js/Tailwind) | Mobile (Expo/React Native/iOS/Android) | Both>`

## Pre-Requisite Inputs

- **Mood Board Sources:** `<docs/design/moodboard/, Figma URL, attached images, or "None provided — run mood board gate">`
- **Repo Design System:** `<DESIGN.md path (expected: ./DESIGN.md) or "Not yet created">`
- **Target Files / Scope:** `<component paths, routes, or feature context link>`

## Craft Constraints

1. If `create-design-md` (or `DESIGN.md` is missing): run the mandatory mood board pre-requisite check first. Pause and ask the user if no mood board exists unless explicit opt-in is stated above.
2. If `build-component` or `anti-slop-review`: read repo-root `DESIGN.md` and `.rules/typescript/ui/frontend.md` before making any recommendation or edit.
3. Enforce all four craft pillars (`emil-design-eng`, `apple-design`, `better-ui`, `ui-ux-pro-max`) via `.skills/engineering/ui-ux/references/`.

## Expected Deliverables

- For `create-design-md`: Populated repo-root `DESIGN.md` (from `.templates/DESIGN.md`) grounded in the mood board + contrast/accessibility check summary.
- For `build-component`: Token-compliant, accessible web/mobile component code with explicit interactive states, GPU-safe motion, and zero AI slop.
- For `anti-slop-review`: A concise `Before | After | Why` table referencing `DESIGN.md` tokens and the 4 craft pillars, plus prioritized fixes.
```
