---
feature: ui-ux-skill-and-design-template
date: 2026-12-21
status: shipped
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent, ui-ux-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: UI/UX Skill External References & Anti-Generic `DESIGN.md`

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `skills/engineering/ui-ux/` currently relies on 4 static hand-written summaries under `references/` that drift from canonical upstream skills/docs, and `templates/DESIGN.md` focuses heavily on visual tokens without enforcing page-level UX composition or an interactive grill gate—causing generic "card soup", boilerplate headers/footers, and AI-slop layouts.
- **User Value:** Agents producing web/mobile UIs consult canonical upstream craft sources (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`, Apple HIG Markdown) and grill-verified `DESIGN.md` blueprints that specify real layout grammar, navigation paradigms, and anti-generic UX rules.
- **Success Criteria:**
  - `skills/engineering/ui-ux/` references/consumes the 3 canonical upstream sources cleanly without stale duplicated prose or exceeding `MAX_SKILL_LINES = 120`.
  - `templates/DESIGN.md` enforces layout/navigation/composition choices (not just colors/fonts) and pairs with a structured grill/quality gate so outputs avoid generic card-soup and boilerplate chrome.
  - All linked agent/rule/guide/validator contracts (`ui-ux-agent`, `frontend.md`, `pnpm validate:strict`) pass with zero drift.

## 2. Actors, Ownership & Boundaries

| Actor / System     | Permissions / Authority                                                | Boundary Touched                                                         |
| ------------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `ui-ux-agent`      | Owns `/ui-ux`, design grilling, `DESIGN.md` authoring, anti-slop audit | `agents/ui-ux-agent/AGENT.md`, `skills/engineering/ui-ux/`               |
| `architect-agent`  | Reviews ADR forks, skill/validator integrity, rule alignment           | `docs/adr/`, `rules/typescript/ui/frontend.md`, `scripts/lib/validators` |
| Consuming AI Agent | Runs `/ui-ux` in host repos; fetches/installs/reads referenced sources | Synced host skills (`sync-skills.ts`), repo-root `DESIGN.md`             |

## 3. Scope & Non-Goals

- **In Scope:**
  - Replace the 4 static paraphrased pillar clones in `skills/engineering/ui-ux/references/` with 2 focused references:
    1. `external-sources.md`: hybrid source router checking locally installed upstream skills (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`), fetching live Apple HIG `.md` topic endpoints (`developer.apple.com/design/human-interface-guidelines.md`), and providing `npx skills add` install commands + compact offline anti-slop floor.
    2. `design-grill-and-ux.md`: mandatory interactive `⏸` Design Grill protocol (post-mood-board, pre-`DESIGN.md`), page layout grammar alternatives to card soup, header/footer/chrome restraint rules, and folded `emil-design-eng`/`better-ui` craft checks.
  - Upgrade `templates/DESIGN.md` (~95–115 lines) with `status`/`grill_status` frontmatter, **UX Architecture & Page Composition Grammar** (Card Discipline + Page Archetype Map), **Navigation, Chrome & Footer Architecture**, **Design Anti-Goals**, and sharpened Anti-Slop Rejection Gate.
  - Update coupled factory docs (`skills/engineering/ui-ux/SKILL.md`, `agents/openai.yaml`, `agents/ui-ux-agent/AGENT.md`, `rules/typescript/ui/frontend.md`, synced indexes/guides) and supersede `ADR-0001` via `ADR-0015`.
- **Non-Goals (Explicitly Excluded):**
  - Vendoring/mirroring upstream skill or HIG markdown files into this repository.
  - Modifying `scripts/bootstrap-host.ts` or `scripts/sync-skills.ts` (`npx skills add` commands live in `external-sources.md`).
  - Building a UI component library or shipping frontend runtime code in this repo.
  - Note on Git branch: `HEAD` is on already-merged `feat/014-agent-driven-ship-workflow` (PR #17 merged); `plan` must branch from fresh `origin/main` rather than nesting.

## 4. Key Scenarios & Recovery

| Scenario                     | Trigger                                          | Expected Outcome                                                                 | Failure / Recovery                                                |
| ---------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| New project `DESIGN.md`      | User runs `/ui-ux` on repo without `DESIGN.md`   | Mood-board check + structured UX/visual grill → tailored non-generic `DESIGN.md` | Missing mood board or vague layout choices → pause & grill user   |
| Live/external ref resolution | Agent executes `/ui-ux` in online or offline env | Resolves canonical upstream skill/HIG guidance cleanly per chosen strategy       | Offline / fetch failure / uninstalled external skill → fallback   |
| Anti-generic UX review       | Agent builds or audits a page/component          | Flags card soup, generic nav/footer, or token drift against `DESIGN.md`          | Rejects generic boilerplate; proposes concrete layout alternative |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                          | State      | Fact & Consequence                                                                              |
| -------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------- |
| `skills/engineering/ui-ux/SKILL.md:1-58`                             | `verified` | Currently links 4 static local files in `references/`; no UX grill step or external ref links.  |
| `skills/engineering/ui-ux/references/*.md`                           | `verified` | 4 short summaries (`apple-design`, `better-ui`, `emil-design-eng`, `ui-ux-pro-max`, ~30-43L).   |
| `templates/DESIGN.md:1-66`                                           | `verified` | Covers visual tokens & motion, but lacks page layout grammar, nav/chrome paradigm, & UX grill.  |
| `ADR-0001` (`docs/adr/ADR-0001-ui-ux-design-system-architecture.md`) | `verified` | Superseded ADR that defined prior 4-pillar static `references/`; replaced by `ADR-0015`.        |
| `scripts/lib/validators/skill-integrity.ts:13,106-144`               | `verified` | Enforces `MAX_SKILL_LINES = 120` and forbids orphaned `references/*.md` files.                  |
| `scripts/lib/sync/skill-sync.ts:184-214`                             | `verified` | Exports entire skill directory flatly to host AI tools and rewrites relative `.md` links.       |
| `https://www.ui-skills.com/skills/emilkowalski/apple-design`         | `verified` | 292-line skill (`npx skills add https://github.com/emilkowalski/skills --skill apple-design`).  |
| `https://www.ui-skills.com/skills/nextlevelbuilder/ui-ux-pro-max`    | `verified` | 246-line skill + local searchable CSV/Python CLI (`npx skills add ... --skill ui-ux-pro-max`).  |
| `https://developer.apple.com/design/human-interface-guidelines.md`   | `verified` | Live Apple DocC Markdown index linking per-topic `.md` pages (`layout`, `color`, `typography`). |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0015`](../../adr/ADR-0015-ui-ux-external-source-routing-and-design-grill.md) — (`accepted`) Hybrid external UI/UX source router, mandatory `DESIGN.md` grill, & anti-generic UX template (supersedes `ADR-0001`).

## 7. Open Unknowns & Blockers

- None (all blocking unknowns resolved and `ADR-0015` accepted on `2026-12-21`).

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-21`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
