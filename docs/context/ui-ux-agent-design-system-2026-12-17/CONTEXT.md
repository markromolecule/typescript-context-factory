---
feature: ui-ux-agent-design-system
date: 2026-12-17
status: ready
owner: pm-agent
reviewers: [architect-agent, ui-ux-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: UI/UX Agent, Design System Skill & `DESIGN.md` Template

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `.agents/ui-ux-agent/` is an unpopulated stub, `.skills/engineering/ui-ux/SKILL.md` and `.templates/DESIGN.md` are empty, and AI-generated web/mobile components drift into generic "AI slop" without a mood-board-grounded `DESIGN.md` contract.
- **User Value:** Developers get a taste-driven `ui-ux-agent`, a repeatable `ui-ux` skill that verifies user mood boards before generating a repo-root `DESIGN.md`, and cross-tool guardrails ensuring every styling/component edit reads `DESIGN.md` and follows four high-craft design systems.
- **Success Criteria:**
  - `.agents/ui-ux-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) encodes `emil-design-eng`, `apple-design`, `better-ui`, and `ui-ux-pro-max` with a mandatory mood board pre-requisite gate and canonical name `ui-ux-agent` (`aliases: ["ux-agent", ...]`).
  - `.skills/engineering/ui-ux/` (`SKILL.md` ≤ 120 lines, `agents/openai.yaml`, 4 per-pillar `references/*.md`) generates/maintains repo-root `DESIGN.md` from `.templates/DESIGN.md` and enforces reading `DESIGN.md` on every styling/component task.
  - `.templates/DESIGN.md` provides an AI-optimized, web+mobile schema covering fonts, type scale, color token layers, spacing/grid, radii/elevation, motion physics, responsive/mobile ergonomics, component specs, and anti-slop rules.
  - `.rules/typescript/ui/frontend.md` requires reading root `DESIGN.md` before styling/component edits; `ctx scaffold design` stamps root `DESIGN.md`; stale `ux-agent` links are reconciled; `pnpm validate:strict` and `pnpm typecheck` pass.

## 2. Actors, Ownership & Boundaries

| Actor / System           | Permissions / Authority                                                     | Boundary Touched                                          |
| ------------------------ | --------------------------------------------------------------------------- | --------------------------------------------------------- |
| End-user developer       | Supplies mood boards (repo paths, Figma/URLs, images); approves `DESIGN.md` | Target repo (`DESIGN.md`, `docs/design/moodboard/`, etc.) |
| `ui-ux-agent`            | Enforces mood board gate, authors `DESIGN.md`, runs anti-slop UI reviews    | `.agents/ui-ux-agent/`, `.skills/engineering/ui-ux/`      |
| Downstream coding agents | Must read root `DESIGN.md` + UI rules before any styling/component change   | Target repo UI code, `.rules/typescript/ui/frontend.md`   |
| Factory CLI & Validator  | Scaffolds `DESIGN.md`, exports skills, validates schemas & cross-references | `app/src/cli/commands/scaffold.command.ts`, `validators/` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Author `.agents/ui-ux-agent/` (`AGENT.md`, `prompts/system-prompt.md`, `prompts/subagent-invocation.md`) with `name: ui-ux-agent` and `ux-agent` alias.
  - Author `.skills/engineering/ui-ux/` (`SKILL.md` ≤ 120 lines, `agents/openai.yaml`, and 4 per-pillar refs: `emil-design-eng.md`, `apple-design.md`, `better-ui.md`, `ui-ux-pro-max.md`).
  - Author `.templates/DESIGN.md` for web & mobile apps (stack-agnostic semantic tokens + CSS/Tailwind/React Native mapping + AI enforcement contract).
  - Update `.rules/typescript/ui/frontend.md` to mandate reading root `DESIGN.md` before styling/component work.
  - Add `ctx scaffold design <project>` to `app/src/cli/commands/scaffold.command.ts`.
  - Fix stale `ux-agent` references in `.agents/README.md`, `.agents/architect-agent/AGENT.md`, and workflow `SKILL.md` files.
- **Non-Goals (Explicitly Excluded):**
  - Shipping runtime UI component libraries or CSS packages — factory produces context/instructions/templates only.
  - Copying verbatim third-party external skill files — distill principles cleanly with zero bloat.
  - Splitting the 4 craft pillars into separate top-level skills — rejected in `ADR-0001`.

## 4. Key Scenarios & Recovery

| Scenario                     | Trigger                                       | Expected Outcome                                                              | Failure / Recovery                                                                              |
| ---------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Mood board pre-requisite     | User runs `ui-ux` skill to create `DESIGN.md` | Scans `docs/design/moodboard/`, `design/moodboard/`, Figma/URLs/prompt images | None found → pause & ask user for mood board assets; proceed from brief only on explicit opt-in |
| Styling / component task     | AI edits/creates web or mobile UI component   | Reads root `DESIGN.md` + `.rules/typescript/ui/frontend.md` + 4 craft pillars | Missing `DESIGN.md` → prompt user to run `ui-ux` skill or `ctx scaffold design` first           |
| Zero-token CLI scaffold      | User runs `ctx scaffold design <name>`        | Writes root `DESIGN.md` from `.templates/DESIGN.md`                           | Existing `DESIGN.md` → abort via `writeNewFile` guard without overwriting                       |
| Factory validation & install | `pnpm validate:strict` / `ctx install`        | Passes JSON schema, ≤120-line skill cap, reference links, agent↔skill bi-link | Validator reports exact path/finding; fix before merge                                          |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                            | State      | Fact & Consequence                                                                        |
| ------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------- |
| `.agents/ui-ux-agent/AGENT.md:1-10`                    | `verified` | Stub has `name: ux-agent` and empty fields; `prompts/*.md` are 0 bytes.                   |
| `.skills/engineering/ui-ux/SKILL.md:1`                 | `verified` | Empty file; `agents/` dir is empty.                                                       |
| `.templates/DESIGN.md:1`                               | `verified` | Empty file; `.templates/` auto-discovered by `asset-catalog.ts:73-77`.                    |
| `app/src/validators/skill-integrity.ts:12,118-123,163` | `verified` | Caps `SKILL.md` at 120 lines; checks `compatibility` paths; rejects orphan references.    |
| `app/src/validators/cross-references.ts:88-144`        | `verified` | Enforces bidirectional `AGENT.md` (`skills`) ↔ `SKILL.md` (agent link).                   |
| `.agents/README.md:24`                                 | `verified` | Stale `./ux-agent/AGENT.md` link (plus 4 consultant mentions) to update to `ui-ux-agent`. |
| `.rules/typescript/ui/frontend.md:1-116`               | `verified` | Existing styling rule; target hook for enforcing root `DESIGN.md` reads.                  |
| `app/src/cli/commands/scaffold.command.ts:178-233`     | `verified` | Supports `context\|adr\|task\|glossary`; clean extension point for `design` subcommand.   |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0001`](../../adr/ADR-0001-ui-ux-design-system-architecture.md) — Lean `ui-ux` `SKILL.md` (≤120 lines) + 4 per-pillar `references/` + root `DESIGN.md` enforcement via `frontend.md` & `ctx scaffold design` (`accepted`).
- **Supporting Docs:** _None needed (no ambiguous domain terms requiring `glossary.md`)._

## 7. Open Unknowns & Blockers

| Question                                                          | Owner | Blocks `ready`? | Resolution |
| ----------------------------------------------------------------- | ----- | --------------- | ---------- |
| _None — all material unknowns resolved during `grill-with-docs`._ | —     | `no`            | —          |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals confirmed by user (`2026-12-17`)
- [x] `grill-with-docs` completed; no material `unknown` or `conflict` remains
- [x] Material architecture forks recorded via `adr` and accepted (`ADR-0001`)
- [x] Resolved Q&A pruned; ready for `plan` handoff once user confirms
