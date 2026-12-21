---
id: ADR-0015
title: Hybrid External UI/UX Source Routing & Mandatory DESIGN.md Grill Contract
date: 2026-12-21
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/ui-ux-skill-and-design-template-2026-12-21/CONTEXT.md
---

# ADR-0015: Hybrid External UI/UX Source Routing & Mandatory `DESIGN.md` Grill Contract

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** [ADR-0001](./ADR-0001-ui-ux-design-system-architecture.md) placed 4 static ~30-line guideline summaries inside `skills/engineering/ui-ux/references/`. Those local clones drift from canonical upstream skills (`emilkowalski/apple-design`, `nextlevelbuilder/ui-ux-pro-max`) and Apple's live Human Interface Guidelines Markdown (`developer.apple.com/design/human-interface-guidelines.md`), miss `ui-ux-pro-max`'s local search tooling, and leave `templates/DESIGN.md` token-heavy without UX composition rules or an interactive design grill—yielding generic card-soup and boilerplate chrome.
- **Constraints:** `scripts/lib/validators/skill-integrity.ts:13` enforces `MAX_SKILL_LINES = 120` and rejects orphaned `references/*.md` files (`:106-144`). `scripts/lib/sync/skill-sync.ts:184-214` exports the skill directory flatly to host AI tools without network calls. `agents/ui-ux-agent/AGENT.md` and `rules/typescript/ui/frontend.md` must remain bidirectionally aligned.
- **Success Condition:** Zero stale duplicated guideline clones, deterministic resolution of canonical upstream skills and live Apple HIG `.md` pages (with safe offline fallback), and a grill-gated `templates/DESIGN.md` that enforces non-generic page layout and navigation architecture.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                  | How It Works                                                                                                                                                                                                                                                                                                             | Pros                                                                                                                           | Cons / Risks                                                                     | Best When                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| **A. Hybrid Source Router + Design Grill Ref (Chosen)** | Replace the 4 clones with 2 lean references: `external-sources.md` (installed skill check → live Apple HIG `.md` routing → `npx skills add` + offline floor) and `design-grill-and-ux.md` (mandatory `⏸` grill + anti-generic layout/chrome rules + folded craft checks), paired with an upgraded `templates/DESIGN.md`. | Zero stale upstream clones; uses real `ui-ux-pro-max` CLI & live HIG `.md`; safe offline fallback; stays well under 120 lines. | Relies on host network or installed external skills for deepest upstream detail. | Multi-host factory skills referencing fast-moving external UI guides |
| **B. Pure Link Delegation (Zero `references/` files)**  | Delete `references/` completely; list only the 3 URLs and `npx skills add` commands inside `SKILL.md`.                                                                                                                                                                                                                   | Minimal file footprint in repo.                                                                                                | Breaks down offline; loses Apple HIG topic-URL routing and structured UX grill.  | Thin pointer-only wrappers with no offline or interactive workflow   |
| **C. Scripted Upstream Snapshot Vendoring**             | Add a script to fetch and vendor upstream `SKILL.md` and Apple HIG slices into `references/` for offline use.                                                                                                                                                                                                            | Works 100% offline.                                                                                                            | Bloats repo, creates licensing/staleness debt, still misses `ui-ux-pro-max` CLI. | Air-gapped enterprise environments with pinned internal standards    |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Hybrid Source Router + Design Grill Reference & Upgraded `templates/DESIGN.md`** (superseding [ADR-0001](./ADR-0001-ui-ux-design-system-architecture.md)).
- **Why:** Eliminates duplicated upstream prose while respecting `MAX_SKILL_LINES = 120` and `sync-skills.ts` portability. Checking installed upstream skills first (`apple-design`, `ui-ux-pro-max`) unlocks their full 250–290-line specs and local search tooling; routing directly to `developer.apple.com/design/human-interface-guidelines.md` topic endpoints keeps HIG guidance current; and embedding a mandatory `⏸` Design Grill + UX composition/navigation sections in `templates/DESIGN.md` directly addresses card soup and boilerplate chrome.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../principles/kiss.md), [`principles/single-responsibility.md`](../../principles/single-responsibility.md), [`principles/open-closed.md`](../../principles/open-closed.md), [`rules/typescript/ui/frontend.md`](../../rules/typescript/ui/frontend.md).

## 4. Consequences & Migration Impact

- **Positive:** Single lean skill (`ui-ux`) with 2 purpose-built references (`external-sources.md`, `design-grill-and-ux.md`), zero paraphrased clones, explicit `grill_status` tracking in `DESIGN.md`, and concrete page-level anti-generic guardrails.
- **Tradeoffs / Follow-ups:** Remove the 4 legacy files under `skills/engineering/ui-ux/references/`; mark `ADR-0001` as `superseded` by `ADR-0015`; update `skills/engineering/ui-ux/SKILL.md`, `skills/engineering/ui-ux/agents/openai.yaml`, `templates/DESIGN.md`, `agents/ui-ux-agent/AGENT.md`, `rules/typescript/ui/frontend.md`, and synced indexes/guides. No changes to `scripts/bootstrap-host.ts` or `scripts/sync-skills.ts`.

## 5. Verification Criteria

- `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass with zero broken links, orphaned references, or `SKILL.md` line-budget (>120) violations.
- `skills/engineering/ui-ux/SKILL.md` links both `references/external-sources.md` and `references/design-grill-and-ux.md`, and all 4 legacy pillar clone files are removed.
- `templates/DESIGN.md` includes `status`/`grill_status` frontmatter, UX Architecture & Page Composition Grammar (Card Discipline + Page Archetype Map), Navigation/Chrome/Footer Architecture, Design Anti-Goals, and Anti-Slop Rejection Gate.
