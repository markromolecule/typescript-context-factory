---
id: ADR-0003
title: Remove app/ CLI Package in Favor of Zero-Build Native-TS Scripts & Daily Cron CI
date: 2026-12-17
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/cli-cleanup-and-script-automation-2026-12-17/CONTEXT.md
---

# ADR-0003: Remove `app/` CLI Package in Favor of Zero-Build Native-TS Scripts & Daily Cron CI

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** `app/src/` maintains a 31-file packaged TypeScript library + 6-command CLI (`ctx`/`tcf`), `exports`/`bin` metadata, and a `tsc` → `dist/` build step. Most interactive commands (`list`, `show`, `scaffold`, `doctor`) duplicate what AI agents already read from `.templates/` and `.rules/`, while `app/README.md` has already drifted. Meanwhile, `ci.yml` runs non-strict validation (`pnpm validate`) with no scheduled staleness checks for `reviewAfter` dates.
- **Constraints:** Preserve 100% of schema (`schemas/*.schema.json`), `skill-integrity`, `agent-integrity`, and bidirectional `cross-references` checks; preserve flat skill export + portable link rewriting for downstream repos; keep Node ≥ 22.18 / 24 compatibility (`engines` + `.github/actions/setup`); satisfy strict TypeScript checking (`pnpm typecheck`).
- **Success Condition:** Zero `app/` or `dist/` build surface, direct `node scripts/*.ts` execution, strict CI (`pnpm validate:strict` passing 100% after populating `.principles/*.md` `sources`), automated daily maintenance & staleness cron, and zero broken `ctx`/`app/` references.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                  | How It Works                                                                                                                                                                                    | Pros                                                                                                             | Cons / Risks                                                                  | Best When                                                                  |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **A. Zero-Build Native-TS `scripts/` + Daily Cron CI**  | Delete `app/` + `dist/` + `ctx`/`tcf`; move validation engine + new staleness checker + lean `sync-skills.ts` into `scripts/` using erasable TS (`noEmit: true`); gate CI & daily cron strictly | Zero build step; full TS type-safety (`tsc --noEmit`); keeps skill syncing & all validators; catches drift daily | Requires Node ≥ 22.18 / 24 (`erasableSyntaxOnly` + `.ts` relative imports)    | Context repos needing lean, typed automation without packaged CLI overhead |
| **B. Plain `.mjs` Scripts (Drop TypeScript Toolchain)** | Delete `app/`, `dist/`, `tsconfig.json`, and `typescript`; port validators and `sync-skills` to plain Node ESM `.mjs` scripts                                                                   | Zero devDependencies for TS; runs on any Node ≥ 22                                                               | Loses compile-time type safety on validator/frontmatter/link-rewriting logic  | Tiny one-file repos with trivial validation and no complex graph checks    |
| **C. Slim Existing `app/` CLI (Keep `dist/` Build)**    | Keep `app/src/` + `tsc` build, delete only `list`/`show`/`scaffold`/`doctor`, keep `ctx validate` and `ctx install` binaries                                                                    | Preserves `ctx` binary UX and `package.json` `exports`                                                           | Keeps `app/` + `dist/` build friction in host submodules and release pipeline | Publicly published npm CLI packages consumed by external developers        |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Zero-Build Native-TS `scripts/` + Daily Cron CI.**
- **Why:** Eliminates the `app/` package, `dist/` compilation, and 4 unused CLI commands while preserving type-safe validation (`pnpm typecheck`), zero-build direct execution (`node scripts/validate.ts`, `node scripts/sync-skills.ts`, `node scripts/check-staleness.ts`), and clean downstream skill syncing. Populating `sources` in `.principles/*.md` unlocks strict CI enforcement (`pnpm validate:strict`), and a dedicated `daily-maintenance.yml` catches time-based `reviewAfter` and stalled `CONTEXT.md` drift without auto-issue noise. Fully reversible if a packaged CLI is ever needed later.
- **Governing Principles / Rules:** [`.principles/kiss.md`](../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.rules/global/1-3-1-rule.md`](../../.rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Removes `app/`, `dist/`, `bin`, `exports`, and `pnpm build`; downstream submodules no longer build before syncing skills; CI enforces strict schema/integrity validation on every push/PR; daily cron catches expired `reviewAfter` dates and stale contexts automatically.
- **Tradeoffs / Follow-ups:** All TypeScript under `scripts/` must use erasable syntax (`erasableSyntaxOnly: true`, explicit `.ts` import extensions) and target Node ≥ 22.18 (update `engines.node` in `package.json`); `release.yml` packages `scripts/` instead of `dist/`; all `ctx`/`app/` references in `README.md`, `docs/`, `.rules/`, `.skills/`, `.agents/`, and `.evals/` must be updated.

## 5. Verification Criteria

- `app/` and `dist/` no longer exist; `package.json` has no `bin`, `exports`, or `build` script.
- `pnpm typecheck`, `pnpm format:check`, `pnpm validate:strict`, `pnpm check:staleness`, and `pnpm sync-skills -- --dry-run` all exit `0` with zero build step.
- `.github/workflows/ci.yml` gates on `format:check`, `typecheck`, and `validate:strict`; `.github/workflows/daily-maintenance.yml` runs daily + `workflow_dispatch` including staleness checks; `.github/workflows/release.yml` packages `scripts/` cleanly without `dist/`.
- Repository grep confirms zero stale references to `app/src`, `ctx `, `tcf`, or `pnpm build` in active docs, rules, skills, agents, workflows, and evals.
