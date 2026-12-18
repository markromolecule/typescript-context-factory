---
feature: readme-cross-links-and-submodule-guides
date: 2026-12-18
status: ready
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Interconnected READMEs, Cross-References & Submodule-First Guides

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Repository directories lack consistent `README.md` coverage (e.g., `.principles/` and nested subdirectories), existing `README.md`s and `docs/guide/HOME.md` have drifted from recent additions (`db-agent`, `devops-agent`, Conventional Commit PR gate), root `README.md` buries the primary Git submodule workflow, and validators do not verify README links or index completeness.
- **User Value:** Engineers adopting `typescript-context-factory` as a top-level Git submodule can onboard in minutes via clear guides and navigate every connected principle, rule, agent, skill, template, eval, schema, and script without dead ends or drift.
- **Success Criteria:**
  - Every in-scope directory has a schema-valid, up-to-date `README.md` that clearly explains its purpose and relationships to sibling/parent/child artifacts.
  - Root `README.md` and `docs/guide/` center the Git submodule workflow in clear, scannable prose reflecting the current codebase.
  - Ongoing drift is prevented via validation and/or workflow hooks (scope to be confirmed during grilling).

## 2. Actors, Ownership & Boundaries

| Actor / System      | Permissions / Authority                                   | Boundary Touched                                             |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------ |
| Host Repo Developer | Adds factory as Git submodule, syncs skills, reads guides | Root `README.md`, `docs/guide/`, `scripts/sync-skills.ts`    |
| Factory Maintainer  | Adds/updates principles, rules, agents, skills, templates | All `**/README.md`, `docs/`, `scripts/validate.ts`, CI       |
| AI Coding Agents    | Follow skills/rules via synced links and index navigation | `.skills/`, `.agents/`, `.rules/`, `.principles/`, `CONTEXT` |

## 3. Scope & Non-Goals

- **In Scope (Confirmed via Grill):**
  - Update all 9 existing `README.md` files (`README.md`, `.agents/`, `.evals/`, `.rules/`, `.skills/`, `.templates/`, `docs/`, `schemas/`, `scripts/`).
  - Create category-hub `README.md` files for `.principles/`, `.github/`, `.rules/{global,typescript}/`, `.rules/typescript/{api,common,database,hooks,ui}/`, `.skills/{engineering,productivity}/`, and `docs/{adr,context,guide,tasks}/`.
  - Establish navigational cross-references across all directories and a clear visual relationship map linking principles, rules, agents, skills, templates, evals, schemas, scripts, CI workflows, and docs.
  - Rewrite root `README.md` with a 60-second Git submodule quickstart standardized on `.context-factory/` (noting custom top-level mount paths also work via `resolveFactoryRoot()`), and split `docs/guide/` into `HOME.md` hub + bite-sized guides (`submodule-setup.md`, `workflow-guide.md`, `architecture-and-relationships.md`, `maintenance.md`).
  - Upgrade `scripts/validate.ts` (`validate:strict`) via [`ADR-0007`](../../adr/ADR-0007-readme-index-graph-and-completeness-validation.md): dynamic `README.md` discovery (excluding `README.md` from principle/rule loaders), relative link checks for all `README.md`s and `docs/guide/*.md`, and single-source index completeness (`docs/adr/README.md` -> ADRs, `docs/tasks/README.md` -> `TASK.md` plans, `docs/context/README.md` -> `CONTEXT-MAP.md` -> `CONTEXT.md` briefs); wire README maintenance checks into `review` and `ship` skills.
- **Non-Goals (Explicitly Excluded — Pending Confirmation):**
  - Changing the core semantics of existing engineering rules, principles, or agent roles beyond cross-referencing/doc-maintenance wiring.
  - Re-introducing a compiled CLI package (ruled out by [`ADR-0003`](../../adr/ADR-0003-scripts-automation-and-cli-removal.md)).

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                    | Expected Outcome                                                              | Failure / Recovery                                                                |
| ------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Submodule onboarding     | Developer adds repo as submodule in a host TypeScript repo | Clear quickstart gets submodule added, deps installed, and skills synced fast | Troubleshooting guide covers empty submodule, missing `/` skills, and re-sync     |
| Repo navigation          | Human or agent enters any folder in the factory            | `README.md` shows purpose, children links, and relationships to other folders | Validator catches broken links or unindexed artifacts before merge                |
| Future codebase updates  | Contributor adds a rule, skill, agent, or template         | `validate:strict` and/or `ship` workflow catches stale/missing README entries | Clear validation finding names the missing/broken README entry and target path    |
| Principle/rule discovery | `.principles/README.md` or `.rules/**/README.md` added     | Discovery treats `README.md` as `index`, never as a principle or rule         | Exclude `README.md` in flat markdown loaders (`document-discovery.ts`, staleness) |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                         | State      | Fact & Consequence                                                                                  |
| --------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| `README.md:61-69`                                   | `verified` | Getting Started uses `git clone`, omits submodule setup, and never links `docs/guide/HOME.md`.      |
| `docs/README.md:1-13`                               | `verified` | Only links `guide/HOME.md`; omits `docs/adr/`, `docs/context/`, and `docs/tasks/`.                  |
| `docs/guide/HOME.md:114-176`                        | `verified` | Covers submodule flow but omits `db-agent`/`devops-agent` and Conventional Commit PR gate.          |
| `scripts/lib/loaders/document-discovery.ts:10-20`   | `verified` | Hardcodes 9 `INDEX_README_CANDIDATES`; `.principles/README.md` and subfolder READMEs unlisted.      |
| `scripts/lib/loaders/document-discovery.ts:107-116` | `verified` | `listFlatMarkdownFiles` does not exclude `README.md` (would misclassify `.principles/README.md`).   |
| `scripts/check-staleness.ts:69-71`                  | `verified` | Calls `listFlatMarkdownFiles(".principles")`; would count `.principles/README.md` if unfiltered.    |
| `scripts/lib/loaders/context-loader.ts:108-135`     | `verified` | Only validates relative links in `agent` and `skill` docs, not `index` READMEs or `docs/guide/`.    |
| `scripts/lib/validators/cross-references.ts:21-144` | `verified` | Enforces bidirectional `principle<->rule` and `agent<->skill`, but no index completeness checks.    |
| `.skills/productivity/ship/SKILL.md:20-28`          | `verified` | Updates host docs/README for endpoints/features, does not explicitly audit directory index READMEs. |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0007`](../../adr/ADR-0007-readme-index-graph-and-completeness-validation.md) — Dynamic README index discovery, link validation & single-source completeness gate (`accepted`)
- **Supporting Docs:** _None needed._

## 7. Open Unknowns & Blockers

_None — all grilling branches resolved and `ADR-0007` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff
