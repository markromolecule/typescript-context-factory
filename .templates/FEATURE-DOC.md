---
title: "<Feature or Endpoint Group Name>"
type: feature-doc
feature: <feature-slug>
updated: YYYY-MM-DD
context: ../context/<feature>-<date>/CONTEXT.md
---

# <Feature or Endpoint Group Name>

> Concise, implementation-accurate documentation generated or updated before shipping. Omit sections that do not apply (e.g., omit **API Endpoints** for non-HTTP features).

## 1. Overview & Behavior

- **Purpose:** <1–2 sentences on what this feature or endpoint group does>
- **Entry Points:** `<module / route / UI route / CLI command>`
- **Related Decisions:** [`ADR-NNNN`](../adr/ADR-NNNN-<slug>.md) (or `None`)

## 2. API Endpoints (Include When HTTP / RPC Routes Are Added or Changed)

### `<METHOD> /api/<path>` (e.g., `POST /api/<feature>`)

- **Auth / Permissions:** `<required role, token, or public>`
- **Idempotency / Rate Limits:** `<key/header or none>`

**Request Body / Query / Params:**

```json
{
  "field": "value"
}
```

**Success Response (`200 OK` / `201 Created`):**

```json
{
  "id": "example-id"
}
```

**Error Responses:**

| Status | Code / Condition           | Recovery / Client Action              |
| ------ | -------------------------- | ------------------------------------- |
| `400`  | Validation error           | Fix invalid fields per `details`      |
| `401`  | Missing or invalid token   | Re-authenticate                       |
| `409`  | Conflict / duplicate state | Retry with fresh state or idempotency |

**Example:**

```bash
curl -X POST https://<host>/api/<feature> \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"field":"value"}'
```

## 3. Configuration, Contracts & Edge Cases

- **Environment / Config:** `<env vars or feature flags, or None>`
- **Key Edge Cases & Failure Modes:** `<brief list of verified edge cases and recovery behaviors>`
