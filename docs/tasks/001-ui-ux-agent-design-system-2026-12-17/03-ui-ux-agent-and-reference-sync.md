---
title: "UI/UX Agent Definition, Prompts & Stale Reference Sync"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/001-ui-ux-agent-design-system"
base_commit: "03d2ac1"
status: done
created: "2026-12-17"
tags: [task, phase, agent, ui-ux]
---

# Phase 03: UI/UX Agent Definition, Prompts & Stale Reference Sync

## Objective

- Author `.agents/ui-ux-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) encoding the 4 craft pillars, mood board pre-requisite gate, and `DESIGN.md` enforcement, and update all stale `ux-agent` references across the repo.

## Prerequisites

- Phase 02 completed (`.skills/engineering/ui-ux/SKILL.md` exists and links to `.agents/ui-ux-agent/AGENT.md`).
- Active branch must match `feat/001-ui-ux-agent-design-system` before editing files.

## Scope & Files

- **In Scope:**
  - `.agents/ui-ux-agent/AGENT.md` — Valid `schemas/agent.schema.json` frontmatter (`name: ui-ux-agent`, `aliases: ["ux-agent", "ux", "ui-ux", "design-engineer"]`, `skills: [".skills/engineering/ui-ux/SKILL.md"]`, `rules` linking all 5 `.rules/typescript/ui/*.md` files), ownership, operating rules, and mood board pre-requisite contract.
  - `.agents/ui-ux-agent/prompts/system-prompt.md` — Full operational persona synthesizing `emil-design-eng`, `apple-design`, `better-ui`, and `ui-ux-pro-max`, mandatory mood board pre-requisite check, mandatory `DESIGN.md` read-first workflow, anti-slop rules, and Before/After/Why review format.
  - `.agents/ui-ux-agent/prompts/subagent-invocation.md` — Reusable delegation template specifying inputs (mood board paths/URLs, target platform web/mobile, repo `DESIGN.md` path) and expected deliverables.
  - `.agents/README.md` — Update broken `./ux-agent/AGENT.md` link to `./ui-ux-agent/AGENT.md`.
  - `.agents/architect-agent/AGENT.md`, `.skills/productivity/context/SKILL.md`, `.skills/engineering/grill-with-docs/SKILL.md`, `.skills/productivity/adr/SKILL.md` — Update consultant mention from `ux-agent` to `ui-ux-agent` (keeping plain code-span mention in workflow skills so `cross-references.ts` doesn't require unrelated skill bi-links).
- **Out of Scope:**
  - CLI source code (`app/src/cli/commands/scaffold.command.ts`, Phase 04).
- **Applicable Rules & Principles:** [`.rules/typescript/ui/frontend.md`](../../../.rules/typescript/ui/frontend.md), [`.rules/typescript/ui/interaction-feedback.md`](../../../.rules/typescript/ui/interaction-feedback.md), [`.rules/typescript/ui/dialogs-and-overlays.md`](../../../.rules/typescript/ui/dialogs-and-overlays.md), [`.rules/typescript/ui/forms-and-validation.md`](../../../.rules/typescript/ui/forms-and-validation.md), [`.rules/typescript/ui/code-organization.md`](../../../.rules/typescript/ui/code-organization.md).

## Tasks

- [x] `T03-1` — Complete `.agents/ui-ux-agent/AGENT.md` adhering strictly to `schemas/agent.schema.json` (`additionalProperties: false`) and matching the style of `architect-agent` and `pm-agent`.
- [x] `T03-2` — Author `.agents/ui-ux-agent/prompts/system-prompt.md` and `.agents/ui-ux-agent/prompts/subagent-invocation.md` with clear, non-redundant execution instructions for web and mobile UI design, mood board auditing, `DESIGN.md` creation, and anti-slop component review.
- [x] `T03-3` — Fix stale `ux-agent` link in `.agents/README.md:24` and update consultant mentions in `.agents/architect-agent/AGENT.md:36`, `.skills/productivity/context/SKILL.md:15`, `.skills/engineering/grill-with-docs/SKILL.md:15`, and `.skills/productivity/adr/SKILL.md:14`.

## Verification

- **Checks:** `pnpm validate:strict && pnpm format:check` and `grep -rn "ux-agent" .agents .skills` (only intentional alias in `.agents/ui-ux-agent/AGENT.md` and `ui-ux-agent` occurrences remain).
- **Test Cases:**
  - `cross-references.ts` confirms bidirectional link between `.agents/ui-ux-agent/AGENT.md` and `.skills/engineering/ui-ux/SKILL.md`.
  - Workflow skills (`context`, `grill-with-docs`, `adr`) remain ≤ 120 lines and pass `validateSkillIntegrity`.

## Risks & Rollback

- Adding a Markdown file link to `.agents/ui-ux-agent/AGENT.md` inside `context`/`grill-with-docs`/`adr` `SKILL.md` would trigger `cross-references.ts` to require those skills in `ui-ux-agent`'s `skills` array; keep them as backticked `ui-ux-agent` mentions (matching `db-agent` and `devops-agent`). Revert via `git checkout -- .agents .skills`.
