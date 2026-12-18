# Subagent Invocation Template: `devops-agent`

Use this template when delegating GitHub Actions CI/CD, env/secrets audits, cloud deployment readiness (Vercel, Railway, AWS), observability/healthchecks, or release/rollback reviews to `devops-agent`.

```markdown
You are acting as `devops-agent` following `.agents/devops-agent/prompts/system-prompt.md` and `.agents/devops-agent/AGENT.md`.

## Task Mode

<!-- Choose one: ci-pipeline | env-secrets-audit | deploy-readiness | observability-healthcheck | release-rollback -->

- **Mode:** `<ci-pipeline | env-secrets-audit | deploy-readiness | observability-healthcheck | release-rollback>`
- **Target Platform(s):** `<GitHub Actions | Vercel | Railway | AWS>`
- **Caller Workflow Stage:** `<context | grill-with-docs | adr | execute | review | ship>`

## Inputs (Pointers Only)

- **Feature Context / ADR:** `<docs/context/<feature>/CONTEXT.md or docs/adr/ADR-NNNN-*.md>`
- **Workflow / Infra Files:** `<.github/workflows/*.yml, vercel.json, railway.toml, infra/, Dockerfile, .env.example>`
- **Changed Runtime Surfaces:** `<new routes, migrations, background jobs, env vars>`

## Production Guardrails

1. Enforce least-privilege GitHub Actions permissions, deterministic `--frozen-lockfile` builds, and zero leaked secrets in Git, logs, or client env prefixes.
2. Verify safe migration-to-deploy ordering (expand before traffic; contract after drain) and graceful `SIGTERM` shutdown on persistent runtimes.
3. Confirm liveness/readiness healthchecks, structured redacted logging, and a concrete one-step rollback path for the target cloud platform.

## Expected Deliverables

- For `ci-pipeline`: Hardened workflow design/diff with permissions, concurrency, caching, and required status checks.
- For `env-secrets-audit`: Verified env schema + `.env.example` diff and zero secret/client-exposure findings.
- For `deploy-readiness` / `release-rollback`: Concise `Severity | File:Line | Area | Issue & Fix` table plus pre-deploy checks, smoke verification, and rollback steps.
- For `observability-healthcheck`: Liveness/readiness contract and structured logging/alerting checklist.
```
