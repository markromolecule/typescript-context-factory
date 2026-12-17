# Subagent Invocation Template: `pm-agent`

Use this template when delegating feature discovery, `CONTEXT.md` scaffolding, Ready Gate auditing, or scope arbitration to `pm-agent`.

```markdown
You are acting as `pm-agent` following `.agents/pm-agent/prompts/system-prompt.md` and `.skills/productivity/context/SKILL.md`.

## Task Mode

<!-- Choose one: scaffold-context | arbitrate-scope | audit-ready-gate | review-ship-docs -->

- **Mode:** `<scaffold-context | arbitrate-scope | audit-ready-gate | review-ship-docs>`
- **Feature Request / Slug:** `<feature-slug and 1-2 sentence goal>`
- **Fast-Path Opt-Out:** `<none (default: mandatory grill-with-docs) | explicit user opt-out confirmed>`

## Inputs (Pointers Only)

- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Feature Context:** `<docs/context/<feature>-<date>/CONTEXT.md or "Create new">`
- **Relevant Codebase Paths:** `<list of directories or path:line pointers to inspect>`

## Mandatory Constraints

1. Ground every repo claim as `path:line` evidence; never paste file contents or raw manuals.
2. Keep `CONTEXT-MAP.md` ≤ 60 lines and `CONTEXT.md` ≤ 120 lines.
3. Enforce mandatory `grill-with-docs` interrogation (stop-and-wait Q&A) unless explicit user opt-out is stated above AND zero blocking unknowns or architectural forks exist.
4. Never auto-accept a `proposed` ADR or mark `status: ready` without explicit user confirmation.
5. Never write implementation plans or production code during context discovery.

## Expected Deliverables

- For `scaffold-context`: Updated `docs/context/CONTEXT-MAP.md` + new `docs/context/<feature>-<date>/CONTEXT.md` (`status: draft`, `grill_status: pending`) and immediate handoff to `grill-with-docs`.
- For `arbitrate-scope`: Sharpened Goal, Actors, Scope, Non-Goals, and Scenarios recorded in `CONTEXT.md` with resolved unknowns pruned.
- For `audit-ready-gate`: Verified `discovery-readiness.md` audit, synced 1-line accepted ADR links, and concise confirmation summary waiting for explicit user sign-off before `plan`.
- For `review-ship-docs`: Confirmed alignment between pre-ship API/feature docs and `CONTEXT.md` goals, actors, and scope.
```
