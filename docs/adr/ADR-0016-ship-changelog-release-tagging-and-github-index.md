---
id: ADR-0016
title: Two-Mode Ship Changelog & Opt-In Release Tagging + .github/AUTOMATION.md Index
date: 2026-12-21
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/ship-changelog-release-and-readme-fix-2026-12-21/CONTEXT.md
---

# ADR-0016: Two-Mode `/ship` Changelog & Opt-In Release Tagging + `.github/AUTOMATION.md` Index

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** (1) `skills/productivity/ship/` has no `CHANGELOG.md` template or release-tag contract, leaving user-facing changes undocumented across PRs while risking unintended release workflow triggers (`.github/workflows/release.yml:3-6`) if tags are pushed automatically; (2) `.github/README.md` (established in `ADR-0007`) takes precedence over root `README.md` on GitHub's repository homepage, hiding the project overview.
- **Constraints:** `ADR-0014` forbids adding custom wrapper scripts to host repos (`git`/`gh` CLI only); `skill-integrity.ts:13` caps `SKILL.md` at `120` lines; `document-discovery.ts:16` and `index-targets.ts:66` currently require `.github/README.md` for strict index graph validation.
- **Success Condition:** Every normal `/ship` PR updates `CHANGELOG.md` under `## [Unreleased]` with zero automatic Git tags; explicit opt-in Release Mode cuts SemVer annotated tags safely behind a `⏸` push gate; root `README.md` renders on GitHub's homepage while `.github/` remains schema-validated and mechanically guarded against `.github/README.md` regression.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                  | How It Works                                                                                                                                                                                                                                                                                                                                                                    | Pros                                                                                                                                                          | Cons / Risks                                                                                                               | Best When                                                                             |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **A. Two-Mode `/ship` + `.github/AUTOMATION.md` (Chosen)**              | Default `/ship` PR mode updates `CHANGELOG.md` (`[Unreleased]` from `templates/CHANGELOG.md`) and never tags; explicit `/ship release vX.Y.Z` promotes `[Unreleased]`, syncs `package.json`, creates annotated tag, and pauses (`⏸`) before `git push origin vX.Y.Z`. Rename `.github/README.md` → `.github/AUTOMATION.md` with validator guard forbidding `.github/README.md`. | Single cohesive delivery skill (`pr-agent`); zero accidental releases; GitHub renders root `README.md`; `.github/` stays auto-indexed and regression-guarded. | Requires updating `layout.ts`, `document-discovery.ts`, `index-targets.ts`, `index-sync.ts`, and `.github/` links.         | Zero-script GitHub delivery repos needing strict release safety and clean homepage UX |
| **B. Separate `/release` Skill + Move `.github/` Doc to `docs/guide/`** | Keep `/ship` for PRs + `[Unreleased]` only; add a new `skills/productivity/release/` skill and relocate `.github/README.md` to `docs/guide/github-automation.md`.                                                                                                                                                                                                               | Clean separation of PR vs. release skills; zero markdown files inside `.github/`.                                                                             | Expands flat exported skill namespace; separates `.github/` index from the directory it documents.                         | Organizations with distinct release-manager personas separate from PR shipping        |
| **C. Auto-Tag on PR Ship + Delete `.github/README.md`**                 | Automatically cut/push tags during `/ship` and drop `.github/` from required index validation.                                                                                                                                                                                                                                                                                  | Fewer workflow branches and less validator code.                                                                                                              | Triggers `.github/workflows/release.yml` / deploys prematurely on routine PRs; loses automated CI workflow index coverage. | Internal throwaway repos without tag-triggered release pipelines                      |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Two-Mode `/ship` (`[Unreleased]` PR Mode + Gated Opt-In Release Mode) & `.github/AUTOMATION.md` Index with Regression Guard**.
- **Why:** Preserves `pr-agent` single-ownership and zero-script portability (`ADR-0014`), guarantees every PR documents user-visible changes in `CHANGELOG.md` without ever firing tag-triggered releases accidentally, and eliminates GitHub's `.github/README.md` shadowing permanently via a validator check while keeping `.github/` self-documented and auto-synced.
- **Governing Principles / Rules:** [`principles/kiss.md`](../../principles/kiss.md), [`principles/single-responsibility.md`](../../principles/single-responsibility.md), [`rules/global/git-commit.md`](../../rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** Standardized `templates/CHANGELOG.md` (Keep a Changelog 1.1.0 + SemVer), root `CHANGELOG.md` bootstrapped and included in `FACTORY_LAYOUT.releaseEntries`, zero accidental tag pushes, and GitHub homepage displays refreshed root `README.md`.
- **Tradeoffs / Follow-ups:** Rename `.github/README.md` → `.github/AUTOMATION.md`; add `githubIndex` and `"CHANGELOG.md"` (`releaseEntries`) to `layout.ts`; update `document-discovery.ts`, `index-targets.ts`, `index-sync.ts`, `index-integrity.ts` (forbidding `.github/README.md`), and unit tests; update `skills/productivity/ship/`, `templates/PR.md`, `agents/pr-agent/AGENT.md`, and root `README.md` (including `typescript-context-harness` remote URL).

## 5. Verification Criteria

- `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass with zero findings.
- Unit tests prove `validateIndexGraph` rejects `.github/README.md` if reintroduced and validates `.github/AUTOMATION.md` cleanly.
- `skills/productivity/ship/SKILL.md` stays ≤ 120 lines, declares `templates/CHANGELOG.md` in `compatibility`, mandates `[Unreleased]` updates on normal PRs, and gates Git release tags behind explicit opt-in + `⏸` push confirmation.
