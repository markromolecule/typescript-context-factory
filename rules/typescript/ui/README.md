---
title: TypeScript UI Rules Index
type: index
tags: [rules, typescript, ui, frontend, design-system]
---

# UI & Frontend Rules (`rules/typescript/ui/`)

Frontend architecture, visual craft, testing, and interaction standards that pair with repo-root [`DESIGN.md`](../../../templates/DESIGN.md) to prevent generic AI UI slop and enforce accessible, responsive components.

## Rules

<!-- factory-index:start -->

| Entry                                                | Summary                                                                                                                                                                      |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`code-organization.md`](code-organization.md)       | Organize frontend code by ownership, dependency direction, and stable public boundaries.                                                                                     |
| [`dialogs-and-overlays.md`](dialogs-and-overlays.md) | Choose and implement dialogs, sheets, popovers, and confirmations without trapping users in unnecessary interruption.                                                        |
| [`forms-and-validation.md`](forms-and-validation.md) | Design efficient, accessible forms that prevent mistakes, preserve user effort, and make recovery clear.                                                                     |
| [`frontend.md`](frontend.md)                         | Enforce styling guidelines for typography, color, spacing, layout, responsiveness, and motion to eliminate generic LLM styling and ensure premium craftsmanship.             |
| [`interaction-feedback.md`](interaction-feedback.md) | Make asynchronous UI state visible, local, recoverable, and proportionate to the user's action.                                                                              |
| [`testing-ui.md`](testing-ui.md)                     | Verify frontend components and user journeys with behavior-first accessible queries, network-boundary mocks, and explicit loading, error, and keyboard-interaction coverage. |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`hooks/`](../hooks/README.md) (query/mutation/client state), [`common/`](../common/README.md) (project structure & type safety)
- **Design System Contract:** [`templates/DESIGN.md`](../../../templates/DESIGN.md) and [`ADR-0001`](../../../docs/adr/ADR-0001-ui-ux-design-system-architecture.md)
- **Owner Agent & Skills:** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md), [`ui-ux`](../../../skills/engineering/ui-ux/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md)
