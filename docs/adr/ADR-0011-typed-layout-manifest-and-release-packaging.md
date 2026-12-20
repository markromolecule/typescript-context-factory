---
id: ADR-0011
title: Typed Layout Manifest and Release Packaging
date: 2026-12-20
status: accepted
owner: architect-agent
featureContext: ../context/visible-content-layout-and-automation-2026-12-20/CONTEXT.md
---

# ADR-0011: Typed Layout Manifest and Release Packaging

> **Token Budget:** Compact 1-3-1 record. See the linked `CONTEXT.md` for feature scope.

## 1. Context & Problem (Define)

- **Problem:** Authored content paths are repeated across TypeScript tools, while release packaging maintains a separate directory list in workflow YAML.
- **Constraints:** Maintenance scripts run as native Node TypeScript (`package.json:12-25`); current root resolution is centralized in `scripts/lib/utils/paths.ts`, but content roots are not; the release workflow hard-codes archive inputs (`.github/workflows/release.yml:70-79`).
- **Success Condition:** One source defines authored content roots and generated client destinations; validation, sync, and release packaging use it consistently.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                    | How It Works                                                                                                                                  | Pros                                                                                                 | Cons / Risks                                                                | Best When                                                           |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **A. Typed TypeScript manifest**          | Add a typed layout module under `scripts/lib/config/`; TypeScript tools import it, and a release-packaging script builds the archive from it. | Fits the existing native-TS toolchain; compiler catches key and path use; no separate config parser. | Workflow delegates packaging to a script; non-TS consumers need an adapter. | Repository automation is the primary consumer.                      |
| **B. JSON manifest**                      | Define paths in a JSON file; scripts load and validate it; packaging script reads the same file.                                              | Language-neutral and directly inspectable by other tools.                                            | Adds runtime parsing/schema work and handling for invalid configuration.    | Other languages or external tools must consume the layout.          |
| **C. Separate configs with drift checks** | Keep TypeScript path constants and the workflow archive list, then validate both against an expected inventory.                               | Smallest change to current runtime boundaries.                                                       | Duplicates the layout and adds a check that must track both copies.         | Independent packaging targets need intentionally different layouts. |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** A (recommended; awaiting user approval)
- **Why:** The current maintainers and packaging flow already run Node scripts. A typed module makes the layout a single source while keeping release packaging in the same toolchain; the workflow only needs to invoke the packager.
- **Governing Principles / Rules:** [KISS](../../principles/kiss.md); [1-3-1 Decision Framework](../../rules/global/1-3-1-rule.md).

## 4. Consequences & Migration Impact

- **Positive:** Loaders, validators, sync, and release packaging can share one authored layout definition.
- **Tradeoffs / Follow-ups:** Add a package script for archive creation; include opt-in repository hooks in the release entries; keep release metadata and checksum upload orchestration in the workflow; validate manifest paths and archive inclusion.

## 5. Verification Criteria

- Path consumers derive authored roots and generated skill targets from the typed manifest.
- Release archive contents match the manifest, and the workflow publishes the generated archive and checksum.
