---
feature: visible-content-layout-and-automation
date: 2026-12-20
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Visible Content Layout and Repository Automation

> **Token Budget:** High-signal brief only. Keep decisions and evidence linked; do not copy source files or workflow rules.

## 1. Goal & Measurable Success

- **Problem:** Authored ecosystem content is stored in hidden top-level directories, and some repository maintenance is manual. The user wants to evaluate a clearer layout and a first automation wave.
- **User Value:** Contributors can find and maintain the factory's authored content and rely on repeatable repository workflows.
- **Success Criteria:** The agreed visible layout, plural `skills/`, `scripts/` ownership, and first-wave automation scope are documented; migration boundaries and verification are resolved during grilling and ADR review.

## 2. Actors, Ownership & Boundaries

| Actor / System                 | Permissions / Authority                                      | Boundary Touched                                  |
| ------------------------------ | ------------------------------------------------------------ | ------------------------------------------------- |
| Repository maintainer          | Chooses migration scope and approves architectural decisions | Repository content, automation, release packaging |
| Contributors and coding agents | Consume source content and run documented checks             | Repository navigation and local workflows         |
| Skill sync targets             | Receive generated skill copies                               | Tool-specific paths such as `.agents/skills/`     |

## 3. Scope & Non-Goals

- **In Scope:**
  - Move authored ecosystem collections to visible top-level directories (Option A), including `skills/` (plural).
  - Keep executable repository tooling in `scripts/`; remove the empty `automation/` directory if verified empty.
  - First automation wave: a layout manifest, `new` scaffolding for skills, rules, agents, principles, and ADRs, Git hooks, and index sync.
  - Have `new` create required companion files, update relevant index links, and fail rather than overwrite existing files.
  - Install hooks explicitly with `pnpm hooks:install`; `commit-msg` checks Conventional Commits, while `pre-commit` checks staged secret filenames and formatting, then runs strict validation when authored content or indexes change.
  - Limit index sync to explicitly marked generated sections; preserve surrounding prose and fail when a required marked section is missing.
  - Use the accepted typed TypeScript layout manifest for maintenance tools and script-driven release packaging.
  - Identify and verify all source references, generated targets, and release/package boundaries affected by the layout.
- **Non-Goals (Explicitly Excluded):**
  - `catalog/` nesting or renaming `scripts/` to `automation/`.
  - Context archival and host `init/doctor` in the first wave.
  - Production implementation before context, ADR, and plan approval gates.

## 4. Key Scenarios & Recovery

| Scenario                                      | Trigger                                       | Expected Outcome                                                                | Failure / Recovery                                                 |
| --------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Contributor adds a supported content item     | Uses the first-wave scaffolding command       | Required files and indexes follow the chosen layout                             | Invalid or conflicting names are rejected with actionable guidance |
| Contributor updates or renames a content path | Runs layout-aware validation, sync, and hooks | Links, indexes, exports, and packaged files stay consistent                     | Checks fail before commit/release and identify stale paths         |
| Existing skill sync runs                      | Sync exports source skills                    | Generated tool paths remain supported independently of source folder visibility | Verify targets and clean only files owned by the sync manifest     |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                                              | State (`verified` \| `assumption` \| `unknown` \| `conflict`) | Fact & Consequence                                                                                                                |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `docs/context/CONTEXT-MAP.md:46-51`                                                      | `verified`                                                    | Existing architecture pointers describe hidden source roots and scripts; the map is currently 51 lines.                           |
| `README.md:69-82`                                                                        | `verified`                                                    | README documents hidden top-level content collections and generated skill evaluation relationships.                               |
| `scripts/lib/targets.ts:21-39`                                                           | `verified`                                                    | Skill sync currently targets `.agents/skills/`; source relocation must preserve or intentionally revise this destination.         |
| `.github/workflows/release.yml:70-79`                                                    | `verified`                                                    | Release packaging has explicit directory entries that must be reviewed during migration.                                          |
| `docs/guide/maintenance.md:32-43`                                                        | `verified`                                                    | Contributor guidance lists manual companion-file maintenance, motivating the selected automation scope.                           |
| `docs/guide/maintenance.md:32-40`                                                        | `verified`                                                    | Existing guidance specifies companion files and indexes for new agents, skills, rules, principles, and ADRs.                      |
| `scripts/lib/gates/workflow-gates.ts:66-81`                                              | `verified`                                                    | Reusable Conventional Commit and secret-filename checks already exist for hooks.                                                  |
| `package.json:12-25`                                                                     | `verified`                                                    | Current package scripts expose no Git hook installer; CI already runs formatting, tests, typecheck, and strict validation.        |
| `scripts/lib/validators/index-integrity.ts:360-520`                                      | `verified`                                                    | Index validation discovers targets and checks link coverage but does not rewrite indexes.                                         |
| `scripts/lib/utils/paths.ts:5-12`                                                        | `verified`                                                    | Factory root resolution is centralized, but content directory names are not configured there.                                     |
| `.github/workflows/release.yml:70-79`                                                    | `verified`                                                    | The release archive currently hard-codes its included directories in YAML.                                                        |
| `automation/`                                                                            | `verified`                                                    | The top-level directory is empty and can be removed if the user confirms the `scripts/` ownership decision in the approved scope. |
| `README.md`, `docs/guide/`, `scripts/`, `.github/workflows/` references to current roots | `verified`                                                    | Current references show a broad path migration; exact generated and external consumer compatibility remains to be grilled.        |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0010`](../../adr/ADR-0010-visible-agent-sources-and-generated-skill-targets.md) — Move authored agent specs to `agents/`; preserve generated `.agents/skills/` destinations.
  - [`ADR-0011`](../../adr/ADR-0011-typed-layout-manifest-and-release-packaging.md) — Define layout in TypeScript and consume it from tools and release packaging.
- **Supporting Docs:** None.

## 7. Open Unknowns & Blockers

| Question                       | Owner | Blocks `ready`? | Resolution                                 |
| ------------------------------ | ----- | --------------- | ------------------------------------------ |
| _No blocking unknowns remain._ | —     | no              | Grill decisions recorded and ADRs accepted |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-20`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded
- [x] Every material architectural fork recorded via `adr` and approved by user (`status: accepted`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff (`2026-12-20`)
