---
id: ADR-0001
title: Modular UI/UX Skill Architecture & DESIGN.md Enforcement Contract
date: 2026-12-17
status: superseded # superseded by ADR-0015-ui-ux-external-source-routing-and-design-grill.md
owner: architect-agent
featureContext: ../context/ui-ux-agent-design-system-2026-12-17/CONTEXT.md
---

# ADR-0001: Modular UI/UX Skill Architecture & `DESIGN.md` Enforcement Contract

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Integrating four distinct UI/UX craft frameworks (`emil-design-eng`, `apple-design`, `better-ui`, `ui-ux-pro-max`), a mandatory mood board pre-requisite gate, and persistent `DESIGN.md` enforcement for web/mobile apps risks exceeding token budgets or fragmenting agent discovery.
- **Constraints:** `app/src/validators/skill-integrity.ts:12` caps `SKILL.md` at `MAX_SKILL_LINES = 120` and rejects orphaned `references/*.md` files (`skill-integrity.ts:118-123`). `cross-references.ts:88-144` requires bidirectional links between `AGENT.md` and `SKILL.md`. `install.command.ts` exports skills flatly and rewrites relative links.
- **Success Condition:** Zero validator violations, lazy-loadable craft depth without prompt bloat, and reliable `DESIGN.md` consultation on every web/mobile styling or component task.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                          | How It Works                                                                                         | Pros                                                               | Cons / Risks                                                       | Best When                                              |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------ |
| **A. Lean `ui-ux` Skill + Per-Pillar Refs**     | Single `SKILL.md` (≤120 lines) linking 4 focused `references/*.md` files + root `DESIGN.md` contract | Respects 120-line cap; modular, lazy-loaded pillars; 1 skill entry | Requires maintaining 4 reference links inside `SKILL.md`           | Multi-pillar domain skills shared across coding tools  |
| **B. Lean `ui-ux` Skill + Single Combined Ref** | Single `SKILL.md` linking one monolithic `references/design-craft-pillars.md`                        | Fewer files to link                                                | Loads all 4 pillars together even when only motion or audit needed | Small single-concern reference guides                  |
| **C. Four Separate Skills + Orchestrator**      | Create 4 standalone skills under `skills/engineering/` plus a `ui-ux` wrapper                        | Independently invokable per pillar                                 | Pollutes `ctx install` flat namespace; duplicates mood-board gates | Distinct workflows owned by separate specialist agents |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Lean `ui-ux` Skill + Per-Pillar `references/`** paired with root `DESIGN.md` enforcement via `rules/typescript/ui/frontend.md` and `ctx scaffold design`.
- **Why:** Complies with `MAX_SKILL_LINES = 120` and KISS by exposing one discoverable `ui-ux` skill and `ui-ux-agent` while letting agents load specific pillar references (`emil-design-eng.md`, `apple-design.md`, `better-ui.md`, `ui-ux-pro-max.md`) on demand. Root `DESIGN.md` mirrors ecosystem conventions (`CLAUDE.md`, `AGENTS.md`) and is reinforced by `rules/typescript/ui/frontend.md` and `ctx scaffold design`.
- **Governing Principles / Rules:** [`principles/single-responsibility.md`](../../principles/single-responsibility.md), [`principles/open-closed.md`](../../principles/open-closed.md), [`principles/kiss.md`](../../principles/kiss.md), [`rules/typescript/ui/frontend.md`](../../rules/typescript/ui/frontend.md).

## 4. Consequences & Migration Impact

- **Positive:** Clean token budget, portable `ctx install` export (relative links rewritten automatically), zero-token `ctx scaffold design`, and consistent `ui-ux-agent` identity (`aliases: ["ux-agent", ...]`).
- **Tradeoffs / Follow-ups:** Update 5 stale `ux-agent` references across `agents/README.md`, `architect-agent`, and workflow skills; maintain bidirectional link between `agents/ui-ux-agent/AGENT.md` and `skills/engineering/ui-ux/SKILL.md`.

## 5. Verification Criteria

- `pnpm validate:strict` passes with zero schema, link, line-count (≤120), or cross-reference findings.
- `ctx scaffold design <project>` creates root `DESIGN.md` from `templates/DESIGN.md` without overwriting existing files.
- `ctx install --targets all --dry-run` includes `ui-ux/SKILL.md`, `ui-ux/agents/openai.yaml`, and all 4 `ui-ux/references/*.md` files.
