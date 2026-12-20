---
title: Developer Guides Index
type: index
tags: [docs, guide, submodule, onboarding]
---

# Developer Guides (`docs/guide/`)

Step-by-step onboarding and operational guides for mounting `typescript-context-factory` as a top-level Git submodule in your TypeScript repository, syncing skills to your AI tools, and running the full delivery workflow.

## Guides

| Guide                        | File                                                                       | Focus                                                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Usage Hub                    | [`HOME.md`](./HOME.md)                                                     | 60-second submodule quickstart and entry point to all focused guides                                                            |
| Submodule Setup              | [`submodule-setup.md`](./submodule-setup.md)                               | Adding `.context-factory/`, syncing skills across AI clients, host `package.json`/`AGENTS.md` wiring, updates & troubleshooting |
| Feature Workflow             | [`workflow-guide.md`](./workflow-guide.md)                                 | All 5 agents, 10 skills, interactive pre-plan `⏸` gates, and autonomous post-plan delivery (`execute → test → review → ship`)   |
| Architecture & Relationships | [`architecture-and-relationships.md`](./architecture-and-relationships.md) | Visual graph, directory relationship matrix, automated invariants, and accepted ADRs                                            |
| Maintenance & Contributing   | [`maintenance.md`](./maintenance.md)                                       | Local scripts, artifact-addition checklist, CI/daily cron workflows, and Conventional Commit PR rules                           |

<!-- factory-index:start -->

### Generated coverage links

- [`HOME.md`](HOME.md)
- [`architecture-and-relationships.md`](architecture-and-relationships.md)
- [`maintenance.md`](maintenance.md)
- [`submodule-setup.md`](submodule-setup.md)
- [`workflow-guide.md`](workflow-guide.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`docs/README.md`](../README.md)
- **Root Quickstart:** [Repository `README.md`](../../README.md)
- **Skills & Sync Script:** [`skills/`](../../skills/README.md) and [`scripts/sync-skills.ts`](../../scripts/sync-skills.ts)
- **Link Validation:** Every relative link across `docs/guide/*.md` is verified automatically by [`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts).
