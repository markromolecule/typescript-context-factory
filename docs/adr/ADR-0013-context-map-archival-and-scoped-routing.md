---
id: ADR-0013
title: Context Map Archival Lifecycle, Unified TS Rules, and Precision Routing
date: 2026-12-20
status: accepted
owner: architect-agent
featureContext: ../context/factory-hardening-and-ts-standards-2026-12-20/CONTEXT.md
---

# ADR-0013: Context Map Archival Lifecycle, Unified TS Rules, and Precision Routing

> **Token Budget:** Compact 1-3-1 record (≤ 80 lines). See linked `CONTEXT.md` for full feature scope.

## 1. Context & Problem (Define)

- **Problem:** Three structural scaling/accuracy limits block reliable host usage: (1) `CONTEXT-MAP.md` is at 54/60 lines because `index-integrity.ts:283-318` requires linking every historical `CONTEXT.md` and accepted ADR in a 60-line file (`workflow-gates.ts:24-29`); (2) `resolve-context.ts` false-matches `user.ts` (`use*.ts`) and backend `src/` (`project-structure.md`), misses `packages/db/src/`, and fans out all 8 `principles/` on every `.ts` file; (3) `FACTORY_LAYOUT.releaseEntries` omits `docs/guide/`, breaking packaged release guide links.
- **Constraints:** Avoid multi-framework stack packs (proven hard to maintain, non-scalable, and bloating); avoid heavy user-facing CLIs; keep host agent workflows automatic and token-lean.
- **Success Condition:** `CONTEXT-MAP.md` stays ≤ 60 lines indefinitely, routing matches real TS paths without principle bloat, unified TS rules cover core production standards, and release archives include working guides.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                          | How It Works                                                                                                                                                                                                                                                                                                                                                            | Pros                                                                                                                                                            | Cons / Risks                                                                           | Best When                                                         |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| **A. Active/Archive map split + unified precision TS routing**  | Support `status: shipped \| archived` moving finished contexts to `docs/context/ARCHIVE.md` (validated alongside `CONTEXT-MAP.md`); ship `docs/guide/` in releases; keep one unified TS rule set with 3 new core rules (`security-and-auth`, `observability-and-logging`, `testing-ui`), tightened globs, and domain-scoped principle resolution + `bootstrap-host.ts`. | Keeps `CONTEXT-MAP.md` ≤ 60 lines forever without losing history, avoids multi-pack bloat, fixes all glob/fan-out bugs, and gives agents zero-friction scripts. | Completed contexts need an archival step during `/ship` (automated by script).         | One cohesive TypeScript factory must stay lean and scale cleanly. |
| **B. Multi-framework opt-in packs + uncapped `CONTEXT-MAP.md`** | Split rules into configurable framework packs via host `.context-factory.json` and remove the 60-line `CONTEXT-MAP.md` budget.                                                                                                                                                                                                                                          | Supports arbitrary non-React/non-Prisma stacks explicitly.                                                                                                      | High maintenance/matrix bloat; `CONTEXT-MAP.md` grows unboundedly in agent context.    | Supporting many divergent TS frameworks is the primary goal.      |
| **C. Rolling deletion of old contexts + manual `--layers`**     | Delete finished rows from `CONTEXT-MAP.md` with no archive file and rely on agents passing `--layers` instead of glob routing.                                                                                                                                                                                                                                          | Zero new files or scripts to build.                                                                                                                             | Loses historical traceability and remains fragile when agents pass `--files`/`--diff`. | Historical context auditability is not needed.                    |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** A (accepted `2026-12-20`)
- **Why:** Option A resolves the `CONTEXT-MAP.md` scaling cliff cleanly via `docs/context/ARCHIVE.md`, keeps the unified TypeScript rule set maintainable (explicitly rejecting multi-framework pack bloat), fixes verified routing precision bugs, fills core TS gaps (security, observability, UI testing), and keeps `docs/guide/` working in release archives.
- **Governing Principles / Rules:** [KISS](../../principles/kiss.md); [Interface Segregation Principle](../../principles/interface-segregation.md); [1-3-1 Decision Framework](../../rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** `CONTEXT-MAP.md` drops back well under 60 lines, `resolve-context.ts` returns precise rules/principles per touched boundary, release tarballs have intact guide links, and agents auto-run `bootstrap-host.ts` / archival / gates.
- **Tradeoffs / Follow-ups:** Update `index-integrity.ts`, `context-resolver.ts`, `layout.ts`, `skills/productivity/ship/SKILL.md`, and `scripts/tests/`; archive the 12 already-shipped factory contexts into `docs/context/ARCHIVE.md`.

## 5. Verification Criteria

- `resolve-context.ts` returns zero React hook/frontend matches for `apps/api/src/server/routers/user.ts`, matches DB rules + `db-agent` for `packages/db/src/client.ts`, and does not dump all 8 principles on an unrelated single `.ts` file.
- `CONTEXT-MAP.md` stays ≤ 60 lines while `pnpm validate:strict` verifies all active (`CONTEXT-MAP.md`) and archived (`ARCHIVE.md`) contexts and `docs/guide/` is included in `FACTORY_LAYOUT.releaseEntries`.
