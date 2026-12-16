---
id: ADR-NNNN
title: <Short Decision Title>
date: YYYY-MM-DD
status: proposed # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/<feature>-<date>/CONTEXT.md
---

# ADR-NNNN: <Short Decision Title>

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** <specific architectural fork to resolve>
- **Constraints:** <hard limits, existing contracts, rules/principles>
- **Success Condition:** <what the chosen option must guarantee>

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option          | How It Works | Pros         | Cons / Risks | Best When     |
| --------------- | ------------ | ------------ | ------------ | ------------- |
| **A. `<name>`** | `<1-line>`   | `<key gain>` | `<key cost>` | `<condition>` |
| **B. `<name>`** | `<1-line>`   | `<key gain>` | `<key cost>` | `<condition>` |
| **C. `<name>`** | `<1-line>`   | `<key gain>` | `<key cost>` | `<condition>` |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** `<A / B / C>`
- **Why:** <justification against constraints, KISS, maintenance burden, and reversibility>
- **Governing Principles / Rules:** <links to `.principles/` and `.rules/typescript/`>

## 4. Consequences & Migration Impact

- **Positive:** `<benefit>`
- **Tradeoffs / Follow-ups:** `<cost or migration step>`

## 5. Verification Criteria

- `<how `plan`and`test` will verify this decision holds>`
