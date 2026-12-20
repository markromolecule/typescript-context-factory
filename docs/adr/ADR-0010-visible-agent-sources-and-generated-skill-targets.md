---
id: ADR-0010
title: Visible Agent Sources and Generated Skill Targets
date: 2026-12-20
status: accepted
owner: architect-agent
featureContext: ../context/visible-content-layout-and-automation-2026-12-20/CONTEXT.md
---

# ADR-0010: Visible Agent Sources and Generated Skill Targets

> **Token Budget:** Compact 1-3-1 record. See the linked `CONTEXT.md` for feature scope.

## 1. Context & Problem (Define)

- **Problem:** Authored agent specifications previously shared the hidden `.agents/` root with generated skill exports under `.agents/skills/`.
- **Constraints:** The sync target table maps Codex and Antigravity project skills to `.agents/skills/` (`scripts/lib/targets.ts:17-41`, `docs/guide/submodule-setup.md:57-70`). The agreed layout makes authored content visible and names the source collection `agents/`.
- **Success Condition:** Source agents are clearly separate from generated client files, and supported client discovery paths continue to work.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                         | How It Works                                                                                                        | Pros                                                                       | Cons / Risks                                                                  | Best When                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| **A. Visible sources, stable targets**         | Move authored agent specifications to `agents/`; retain generated Codex and Antigravity files in `.agents/skills/`. | Matches the agreed visible layout and preserves the current sync contract. | Requires updating source references, validators, release packaging, and docs. | Source content and tool output need distinct ownership.          |
| **B. Keep the shared hidden root**             | Keep agent specifications in `.agents/` and generated exports in `.agents/skills/`.                                 | Smallest source migration; current clients keep their paths.               | Leaves authored content hidden and the source/output namespace coupled.       | Avoiding a broad path migration is the priority.                 |
| **C. Nest authored specs under the tool root** | Move authored specifications to `.agents/source/` and keep generated output in `.agents/skills/`.                   | Separates source and generated files while preserving client paths.        | Keeps authored content hidden and adds a special source subdirectory.         | Client compatibility is fixed while root visibility is deferred. |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** A (recommended; awaiting user approval)
- **Why:** It resolves the source/output collision while preserving the already documented client discovery destinations. The migration is broad but reversible and aligns with the user's Option A direction.
- **Governing Principles / Rules:** [KISS](../../principles/kiss.md); [1-3-1 Decision Framework](../../rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Authored `agents/` is visible, while generated client skills remain in their tool-owned directory.
- **Tradeoffs / Follow-ups:** Update source discovery, links, indexes, packaging, and tests when planning the migration; preserve `.agents/skills/` ownership and sync cleanup boundaries.

## 5. Verification Criteria

- Existing Codex and Antigravity sync commands still target `.agents/skills/` and clean only manifest-owned exports.
- Validation, generated indexes, release contents, and repository links resolve from the new authored `agents/` source.
