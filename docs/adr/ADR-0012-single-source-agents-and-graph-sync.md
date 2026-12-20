---
id: ADR-0012
title: Single-Source Agents, Deduplicated Indexes, and Automated Graph Sync
date: 2026-12-20
status: accepted
owner: architect-agent
featureContext: ../context/factory-hardening-and-ts-standards-2026-12-20/CONTEXT.md
---

# ADR-0012: Single-Source Agents, Deduplicated Indexes, and Automated Graph Sync

> **Token Budget:** Compact 1-3-1 record (≤ 80 lines). See linked `CONTEXT.md` for full feature scope.

## 1. Context & Problem (Define)

- **Problem:** Maintaining the factory currently requires duplicating content across multiple files: `agents/<name>/prompts/{system-prompt,subagent-invocation}.md` (10 files) repeats `AGENT.md` and `SKILL.md` rules (`agent-integrity.ts:10-13`), READMEs duplicate hand-authored link tables with generated coverage blocks (`sync-indexes.ts:15-26`), `docs/guide/HOME.md` duplicates `docs/guide/README.md`, and adding one TypeScript rule requires manual bidirectional edits across 5–7 files (`cross-references.ts:91-170`).
- **Constraints:** Preserve zero-build native-TS scripts (`ADR-0003`), strict schema/link validation (`ADR-0007`), and agent-readable Markdown without forcing a heavy user-facing CLI.
- **Success Condition:** Every agent spec, directory index, and rule↔principle relationship has one canonical source of truth, and automated sync keeps derived links valid.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                               | How It Works                                                                                                                                                                                                                      | Pros                                                                                                                     | Cons / Risks                                                                              | Best When                                                        |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **A. Single-source Markdown + automated graph sync** | Collapse `agents/*/prompts/` into lean `AGENT.md` specs, remove `HOME.md`, make marked index sections the single link list per README, and derive `principles/*.md` `appliesTo`/body links from rule frontmatter via sync script. | Removes 11 redundant files, eliminates double README links, cuts rule-edit tax to 1 file, keeps plain Markdown readable. | Requires updating `agent-integrity.ts`, `scaffolding.ts`, `agent.schema.json`, and tests. | Zero-build readability and low maintenance friction both matter. |
| **B. Keep separate `prompts/` & manual cross-links** | Retain `agents/*/prompts/` and manual principle edits; only trim overlapping prose and remove `HOME.md` + duplicate README lists.                                                                                                 | Minimal validator/schema changes; preserves standalone prompt templates.                                                 | Leaves 10 extra files to drift and keeps the 5–7 file manual rule-edit tax.               | External automation specifically imports `prompts/*.md` paths.   |
| **C. Compile Markdown from YAML/JSON manifests**     | Author agents, indexes, and cross-references in YAML/JSON registries and generate Markdown files via build script.                                                                                                                | Strictest programmatic schema guarantees and zero manual formatting.                                                     | Violates zero-build Markdown-first ergonomics (`ADR-0003`) and hurts diffs.               | Context assets are consumed strictly by code rather than humans. |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** A (accepted `2026-12-20`)
- **Why:** Option A removes all three duplication axes (agent prompts, README coverage blocks, manual bidirectional principle links) while keeping every artifact human- and agent-readable Markdown. Rule frontmatter becomes the single source of truth for `principles/*.md` reverse links via a small idempotent sync script invoked automatically by agents and `pnpm new`.
- **Governing Principles / Rules:** [KISS](../../principles/kiss.md); [Single Responsibility Principle](../../principles/single-responsibility.md); [1-3-1 Decision Framework](../../rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** 11 redundant files removed (`10` agent prompt files + `docs/guide/HOME.md`), zero duplicate README link blocks, and 1-command automated graph/index sync.
- **Tradeoffs / Follow-ups:** Update `agent-integrity.ts`, `scaffolding.ts`, `sync-indexes.ts` (or sibling `sync-graph.ts`), `docs/guide/`, and `scripts/tests/` to match the single-source `AGENT.md` contract.

## 5. Verification Criteria

- `pnpm sync:indexes` (and graph sync) is idempotent and leaves `pnpm validate:strict` passing with zero broken links or orphaned rules.
- `agents/*/AGENT.md` passes schema and integrity checks without `prompts/` directories, and no `README.md` duplicates curated links with a second coverage list.
