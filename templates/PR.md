# Pull Request

<!--
  Canonical Pull Request template for agent-driven `/ship` (`pr-agent`).
  Host repos may copy this file verbatim to `.github/pull_request_template.md`,
  or fill and pass it directly to `gh pr create --body-file` / `gh pr edit --body-file`.
-->

## Summary

- **What changed:** `<1–3 concise bullets covering user-visible or technical changes>`
- **Why:** `<problem solved or decision implemented>`

## Context & Traceability

- **Feature Context:** `<link to CONTEXT.md or N/A>`
- **Accepted ADRs:** `<link to docs/adr/ADR-NNNN-*.md or None>`
- **Task Plan:** `<link to TASK.md or Standalone>`

## Verification Matrix

| Check / Surface        | Command / Workflow                       | Status             | Notes                   |
| ---------------------- | ---------------------------------------- | ------------------ | ----------------------- |
| Typecheck              | `<e.g., pnpm typecheck>`                 | `pass` / `n/a`     | `<scope or clean>`      |
| Lint & Format          | `<e.g., pnpm lint && pnpm format:check>` | `pass` / `n/a`     | `<scope or clean>`      |
| Tests (Unit / E2E)     | `<e.g., pnpm test>`                      | `pass` / `n/a`     | `<affected suites>`     |
| Build / Validators     | `<e.g., pnpm build / validate:strict>`   | `pass` / `n/a`     | `<notes>`               |
| GitHub Actions CI & PR | `gh pr checks --watch`                   | `pending` → `pass` | `<iterations / reruns>` |

## Docs, Risks & Rollback

- **Changelog (`CHANGELOG.md`):** `<Updated under ## [Unreleased] (Added/Changed/Fixed/...) or N/A (trivial formatting/typo-only chore)>`
- **Docs Updated:** `<API OpenAPI/Scalar, docs/api/, docs/features/, READMEs, or None (internal refactor)>`
- **Risks / Migrations / Env:** `<schema migrations, new env vars, breaking changes, or None>`
- **Rollback Plan:** `<git revert / deployment rollback step>`

## Merge-Readiness Checklist

- [ ] Branch isolated (`HEAD === task_branch !== main`) with zero secrets, `.env` files, or stray edits
- [ ] User-facing changes documented in `CHANGELOG.md` under `## [Unreleased]` (no release tag created or pushed)
- [ ] Every commit subject and PR title conforms to Conventional Commits (`rules/global/git-commit.md`)
- [ ] Local checks (typecheck, lint/format, tests, build) passed prior to push
- [ ] All required GitHub Actions CI/CD & PR checks passed (`gh pr checks`)
- [ ] Actionable PR review comments resolved; any design/product questions escalated to maintainer
- [ ] **Merge Gate:** Ready for maintainer review and explicit merge approval (never auto-merged)
