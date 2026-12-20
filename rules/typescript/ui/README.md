---
title: TypeScript UI Rules Index
type: index
tags: [rules, typescript, ui, frontend, design-system]
---

# UI & Frontend Rules (`rules/typescript/ui/`)

Frontend architecture, visual craft, and interaction standards that pair with repo-root [`DESIGN.md`](../../../templates/DESIGN.md) to prevent generic AI UI slop and enforce accessible, responsive components.

## Rules

| Rule                     | File                                                   | Summary                                                                                                  |
| ------------------------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Code Organization        | [`code-organization.md`](./code-organization.md)       | Organize React/Next.js/Vite/Astro UI by ownership, dependency direction, and stable public boundaries    |
| Dialogs & Overlays       | [`dialogs-and-overlays.md`](./dialogs-and-overlays.md) | Accessible dialogs, drawers, sheets, popovers, and confirmations without trapping users                  |
| Forms & Validation       | [`forms-and-validation.md`](./forms-and-validation.md) | Accessible forms that prevent errors, preserve user input, and provide clear recovery                    |
| Frontend Styling & Craft | [`frontend.md`](./frontend.md)                         | Typography, color tokens, spacing, layout, responsiveness, motion, and anti-slop `DESIGN.md` enforcement |
| Interaction Feedback     | [`interaction-feedback.md`](./interaction-feedback.md) | Visible, local, recoverable loading, empty, success, error, optimistic, and retry states                 |

<!-- factory-index:start -->

### Generated coverage links

- [`code-organization.md`](code-organization.md)
- [`dialogs-and-overlays.md`](dialogs-and-overlays.md)
- [`forms-and-validation.md`](forms-and-validation.md)
- [`frontend.md`](frontend.md)
- [`interaction-feedback.md`](interaction-feedback.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`hooks/`](../hooks/README.md) (query/mutation/client state), [`common/`](../common/README.md) (project structure & type safety)
- **Design System Contract:** [`templates/DESIGN.md`](../../../templates/DESIGN.md) and [`ADR-0001`](../../../docs/adr/ADR-0001-ui-ux-design-system-architecture.md)
- **Owner Agent & Skills:** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`ui-ux`](../../../skills/engineering/ui-ux/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md)
