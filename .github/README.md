---
title: GitHub Automation & CI Index
type: index
tags: [github, ci, workflows, automation]
---

# GitHub Automation (`.github/`)

Automated CI/CD, PR hygiene, dependency updates, security scanning, and scheduled maintenance workflows that keep the TypeScript Context Factory validated and healthy.

## Workflows (`.github/workflows/`)

| Workflow                                                     | Trigger                          | Purpose                                                                                                                                                |
| ------------------------------------------------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`ci.yml`](./workflows/ci.yml)                               | Push / PR to `main`, manual      | Runs Prettier (`pnpm format:check`), TypeScript (`pnpm typecheck` on Node 22 & 24), and strict validation (`pnpm validate:strict`)                     |
| [`pr-checks.yml`](./workflows/pr-checks.yml)                 | Pull Request events              | Validates PR title adherence to [Conventional Commits](../rules/global/git-commit.md) and PR hygiene checks                                            |
| [`daily-maintenance.yml`](./workflows/daily-maintenance.yml) | Daily cron (`02:00 UTC`), manual | Runs [`check-staleness.ts`](../scripts/check-staleness.ts) and [`validate.ts`](../scripts/validate.ts) to flag expired principles and stalled contexts |
| [`security.yml`](./workflows/security.yml)                   | Push / PR to `main`, weekly cron | Runs dependency audit and repository security checks                                                                                                   |
| [`release.yml`](./workflows/release.yml)                     | Semver tags (`v*`)               | Publishes tagged GitHub Releases for downstream submodule pinning                                                                                      |

## Reusable Actions & Dependency Config

- [`actions/setup/action.yml`](./actions/setup/action.yml) — Composite action installing pnpm, Node.js with caching, and `--frozen-lockfile` dependencies.
- [`dependabot.yaml`](./dependabot.yaml) — Weekly automated npm dependency update PRs.

<!-- factory-index:start -->

### Generated coverage links

- [`actions/setup/action.yml`](actions/setup/action.yml)
- [`dependabot.yaml`](dependabot.yaml)
- [`workflows/ci.yml`](workflows/ci.yml)
- [`workflows/daily-maintenance.yml`](workflows/daily-maintenance.yml)
- [`workflows/pr-checks.yml`](workflows/pr-checks.yml)
- [`workflows/release.yml`](workflows/release.yml)
- [`workflows/security.yml`](workflows/security.yml)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Maintenance Scripts:** [`scripts/`](../scripts/README.md) (`validate.ts`, `check-staleness.ts`, `sync-skills.ts`)
- **Commit & PR Standard:** [`rules/global/git-commit.md`](../rules/global/git-commit.md) and [`ship`](../skills/productivity/ship/SKILL.md)
- **Owner Agent:** [`devops-agent`](../agents/devops-agent/AGENT.md)
- **Operations Guide:** [`docs/guide/maintenance.md`](../docs/guide/maintenance.md)
