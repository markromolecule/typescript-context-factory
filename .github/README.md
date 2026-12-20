---
title: GitHub Automation & CI Index
type: index
tags: [github, ci, workflows, automation]
---

# GitHub Automation (`.github/`)

Automated CI/CD, PR hygiene, dependency updates, security scanning, and scheduled maintenance workflows that keep the TypeScript Context Factory validated and healthy.

## Workflows, Actions & Config

<!-- factory-index:start -->

| Entry                                                                | Summary                                |
| -------------------------------------------------------------------- | -------------------------------------- |
| [`actions/setup/action.yml`](actions/setup/action.yml)               | Setup Node.js and pnpm workflow/config |
| [`dependabot.yaml`](dependabot.yaml)                                 | GitHub configuration                   |
| [`workflows/ci.yml`](workflows/ci.yml)                               | CI workflow/config                     |
| [`workflows/daily-maintenance.yml`](workflows/daily-maintenance.yml) | Daily Maintenance workflow/config      |
| [`workflows/pr-checks.yml`](workflows/pr-checks.yml)                 | PR Checks workflow/config              |
| [`workflows/release.yml`](workflows/release.yml)                     | Release workflow/config                |
| [`workflows/security.yml`](workflows/security.yml)                   | Security workflow/config               |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Maintenance Scripts:** [`scripts/`](../scripts/README.md) (`validate.ts`, `check-staleness.ts`, `sync-skills.ts`)
- **Commit & PR Standard:** [`rules/global/git-commit.md`](../rules/global/git-commit.md) and [`ship`](../skills/productivity/ship/SKILL.md)
- **Owner Agent:** [`devops-agent`](../agents/devops-agent/AGENT.md)
- **Operations Guide:** [`docs/guide/maintenance.md`](../docs/guide/maintenance.md)
