---
id: ADR-0007
title: Dynamic README Index Discovery, Link Validation & Completeness Enforcement
date: 2026-12-18
status: accepted
owner: architect-agent
featureContext: ../context/readme-cross-links-and-submodule-guides-2026-12-18/CONTEXT.md
---

# ADR-0007: Dynamic README Index Discovery, Link Validation & Completeness Enforcement

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `document-discovery.ts:10-20` hardcodes 9 `README.md` paths (missing `.principles/README.md`, `.github/README.md`, and category subfolder READMEs), `listFlatMarkdownFiles` does not exclude `README.md` (breaking `.principles/` and `.rules/global/` if READMEs are added), and `validate.ts` never checks relative Markdown links or directory-to-README completeness for index files or `docs/guide/`.
- **Constraints:** Must remain zero-build native TypeScript (`scripts/`), preserve `schemas/index.schema.json` validation, avoid duplicating `docs/context/CONTEXT-MAP.md`, and keep CI (`pnpm validate:strict`) fast and deterministic.
- **Success Condition:** Every category-hub `README.md` and `docs/guide/*.md` is automatically discovered, has zero broken relative links, and fails `validate:strict` whenever a child artifact or category hub is unindexed.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                   | How It Works                                                                                                                                                                                                                                                                                                     | Pros                                                                                       | Cons / Risks                                                                     | Best When                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **A. Expand Hardcoded List + Link Check Only**           | Add new README paths to `INDEX_README_CANDIDATES` and validate relative Markdown links; rely on manual review to list new files                                                                                                                                                                                  | Minimal validator code; low chance of false positives                                      | New directories or artifacts silently drift out of READMEs between PRs           | Infrequently updated static documentation sites                 |
| **B. Auto-Generated READMEs via Script**                 | Generate all directory `README.md` files from frontmatter metadata via a CLI script and diff-check in CI                                                                                                                                                                                                         | Impossible to drift; uniform formatting                                                    | Strips hand-written relationship narratives, usage context, and readable prose   | Pure API reference catalogs with no human onboarding narrative  |
| **C. Dynamic Index Discovery + Graph/Completeness Gate** | Discover all repository `README.md`s dynamically (excluding `README.md` from principle/rule loaders), validate relative links in all `README.md`s & `docs/guide/*.md`, and enforce category-hub completeness (with `docs/context/README.md` delegating feature rows to `CONTEXT-MAP.md`) + `review`/`ship` hooks | Preserves human-readable prose & relationship maps while mechanically preventing doc drift | Requires adding explicit completeness rules per directory kind in `scripts/lib/` | Living context-engineering repos consumed by humans & AI agents |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option C — Dynamic Index Discovery + Graph/Completeness Gate** paired with `review` and `ship` maintenance hooks.
- **Why:** Hand-authored READMEs and submodule guides are essential for human readability and explaining _why_ components connect (ruling out Option B), while hardcoded lists and link-only checks allow newly added rules, principles, skills, templates, ADRs, or tasks to silently disappear from navigation (ruling out Option A). Option C keeps zero-build simplicity, reuses `extractRelativeMarkdownLinks`, fixes the `README.md` exclusion bug in `listFlatMarkdownFiles` (protecting both `validate.ts` and `check-staleness.ts`), and enforces single-source-of-truth indexing (`docs/adr/README.md` -> ADRs, `docs/tasks/README.md` -> `TASK.md` plans, `docs/context/README.md` -> `CONTEXT-MAP.md` -> `CONTEXT.md` briefs).
- **Governing Principles / Rules:** [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../.principles/kiss.md), [`.rules/typescript/common/module-and-imports.md`](../../.rules/typescript/common/module-and-imports.md).

## 4. Consequences & Migration Impact

- **Positive:** Every future rule, principle, agent, skill, template, schema, eval, script, ADR, task, or guide is guaranteed to be wired into its parent index and free of broken links before merge.
- **Tradeoffs / Follow-ups:** Update `document-discovery.ts` (`README.md` exclusion + dynamic index discovery), add `scripts/lib/validators/index-integrity.ts` (relative links + directory completeness + `CONTEXT-MAP.md` coverage), wire into `context-loader.ts`, and update `review-checklist.md` + `ship/SKILL.md` to remind agents to keep affected `README.md`s updated.

## 5. Verification Criteria

- `pnpm validate:strict` discovers all index `README.md`s (including `.principles/README.md`, `.github/README.md`, and category hubs) and passes with 0 findings.
- `pnpm check:staleness` checks only `.principles/*.md` (excluding `.principles/README.md`) and passes with 0 findings.
- Temporarily introducing a broken relative link in a `README.md` / `docs/guide/*.md` or omitting a child doc from its parent `README.md` causes `pnpm validate:strict` to fail with a clear actionable finding.
