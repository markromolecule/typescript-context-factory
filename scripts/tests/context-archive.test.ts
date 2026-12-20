import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { FACTORY_LAYOUT } from "../lib/config/layout.ts";
import { checkRepositoryStaleness } from "../lib/staleness.ts";
import { archiveContextBrief } from "../lib/sync/context-archive.ts";
import type { DocumentValidationResult } from "../lib/types/validation.ts";
import { checkContextMapIntegrity } from "../lib/validators/context-map-integrity.ts";

test("archiveContextBrief marks CONTEXT.md shipped, moves row to ARCHIVE.md, and is idempotent", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-archive-"));
  try {
    await mkdir(path.join(rootDir, "docs/context/sample-2026-12-01"), {
      recursive: true,
    });
    await mkdir(path.join(rootDir, "docs/adr"), { recursive: true });

    await writeFile(
      path.join(rootDir, "docs/context/sample-2026-12-01/CONTEXT.md"),
      [
        "---",
        "feature: sample",
        "date: 2026-12-01",
        "status: ready",
        "grill_status: completed",
        "owner: pm-agent",
        "contextMap: ../CONTEXT-MAP.md",
        "---",
        "",
        "# Context: Sample",
        "",
      ].join("\n"),
      "utf8",
    );

    await writeFile(
      path.join(rootDir, "docs/context/CONTEXT-MAP.md"),
      [
        "---",
        "title: Context Map",
        "type: context-map",
        "updated: 2026-12-01",
        "---",
        "",
        "# Context Map",
        "",
        "## Active Feature Contexts",
        "",
        "| Feature | Status | Context Brief | Task Plan | Task Branch | Owner Agent |",
        "| ------- | ------ | ------------- | --------- | ----------- | ----------- |",
        "| `sample` | `ready` | [`sample-2026-12-01/CONTEXT.md`](./sample-2026-12-01/CONTEXT.md) | `—` | `feat/001-sample` | `pm-agent` |",
        "",
      ].join("\n"),
      "utf8",
    );

    const first = await archiveContextBrief({
      cwd: rootDir,
      contextPath: "docs/context/sample-2026-12-01/CONTEXT.md",
      status: "shipped",
      date: "2026-12-20",
    });
    assert.equal(first.contextUpdated, true);
    assert.equal(first.mapUpdated, true);
    assert.equal(first.archiveUpdated, true);

    const updatedContext = await readFile(
      path.join(rootDir, "docs/context/sample-2026-12-01/CONTEXT.md"),
      "utf8",
    );
    assert.match(updatedContext, /^status: shipped$/m);

    const updatedMap = await readFile(
      path.join(rootDir, "docs/context/CONTEXT-MAP.md"),
      "utf8",
    );
    assert.doesNotMatch(updatedMap, /sample-2026-12-01\/CONTEXT\.md/);

    const archiveRaw = await readFile(
      path.join(rootDir, "docs/context/ARCHIVE.md"),
      "utf8",
    );
    assert.match(archiveRaw, /sample-2026-12-01\/CONTEXT\.md/);
    assert.match(archiveRaw, /`shipped`/);

    // Validator should pass cleanly when shipped context lives only in ARCHIVE.md.
    const contextIndexDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    await checkContextMapIntegrity(
      rootDir,
      new Map([[contextIndexDoc.filePath, contextIndexDoc]]),
    );
    assert.equal(contextIndexDoc.valid, true);
    assert.deepEqual(contextIndexDoc.findings, []);

    // Staleness check must treat shipped/archived briefs as terminal (non-stale).
    const staleness = await checkRepositoryStaleness(rootDir, "2027-06-01", 14);
    assert.deepEqual(staleness.findings, []);

    // Second invocation must be a no-op.
    const second = await archiveContextBrief({
      cwd: rootDir,
      contextPath: "docs/context/sample-2026-12-01/CONTEXT.md",
      status: "shipped",
      date: "2026-12-20",
    });
    assert.equal(second.contextUpdated, false);
    assert.equal(second.mapUpdated, false);
    assert.equal(second.archiveUpdated, false);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("checkContextMapIntegrity flags contexts duplicated in both CONTEXT-MAP and ARCHIVE", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-archive-dup-"));
  try {
    await mkdir(path.join(rootDir, "docs/context/dup-2026-12-01"), {
      recursive: true,
    });
    await writeFile(
      path.join(rootDir, "docs/context/dup-2026-12-01/CONTEXT.md"),
      "---\nfeature: dup\nstatus: shipped\n---\n\n# Dup\n",
      "utf8",
    );
    const link = "[`dup`](./dup-2026-12-01/CONTEXT.md)\n";
    await writeFile(
      path.join(rootDir, "docs/context/CONTEXT-MAP.md"),
      link,
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/context/ARCHIVE.md"),
      link,
      "utf8",
    );

    const contextIndexDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    await checkContextMapIntegrity(
      rootDir,
      new Map([[contextIndexDoc.filePath, contextIndexDoc]]),
    );
    assert.equal(contextIndexDoc.valid, false);
    assert.match(contextIndexDoc.findings[0]!.message, /listed in both/);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("FACTORY_LAYOUT.releaseEntries includes docs/guide so packaged README guide links resolve", () => {
  assert.ok(
    (FACTORY_LAYOUT.releaseEntries as readonly string[]).includes("docs/guide"),
  );
});

test("archiveContextBrief rejects missing CONTEXT.md and respects --dry-run without mutating disk", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-archive-edge-"));
  try {
    await assert.rejects(
      archiveContextBrief({
        cwd: rootDir,
        contextPath: "docs/context/missing/CONTEXT.md",
      }),
      /CONTEXT\.md not found/,
    );

    await mkdir(path.join(rootDir, "docs/context/dry-2026-12-20"), {
      recursive: true,
    });
    const ctxPath = path.join(
      rootDir,
      "docs/context/dry-2026-12-20/CONTEXT.md",
    );
    const initial = "---\nfeature: dry\ndate: 2026-12-20\nstatus: ready\n---\n";
    await writeFile(ctxPath, initial, "utf8");

    const res = await archiveContextBrief({
      cwd: rootDir,
      contextPath: "docs/context/dry-2026-12-20/CONTEXT.md",
      status: "archived",
      dryRun: true,
    });
    assert.equal(res.contextUpdated, true);
    assert.equal(await readFile(ctxPath, "utf8"), initial);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("checkContextMapIntegrity flags shipped context left in CONTEXT-MAP and unlinked accepted ADR", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-archive-adr-"));
  try {
    await mkdir(path.join(rootDir, "docs/context/done-2026-12-20"), {
      recursive: true,
    });
    await mkdir(path.join(rootDir, "docs/adr"), { recursive: true });

    await writeFile(
      path.join(rootDir, "docs/context/done-2026-12-20/CONTEXT.md"),
      "---\nfeature: done\nstatus: shipped\n---\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/context/CONTEXT-MAP.md"),
      "[`done`](./done-2026-12-20/CONTEXT.md)\n",
      "utf8",
    );
    await writeFile(
      path.join(rootDir, "docs/adr/ADR-0001-unlinked.md"),
      "---\nid: ADR-0001\nstatus: accepted\n---\n",
      "utf8",
    );

    const contextIndexDoc: DocumentValidationResult = {
      filePath: "docs/context/README.md",
      kind: "index",
      schemaPath: "schemas/index.schema.json",
      valid: true,
      findings: [],
    };
    await checkContextMapIntegrity(
      rootDir,
      new Map([[contextIndexDoc.filePath, contextIndexDoc]]),
    );
    assert.equal(contextIndexDoc.valid, false);
    assert.ok(
      contextIndexDoc.findings.some((f) =>
        /terminal status "shipped"/.test(f.message),
      ),
    );
    assert.ok(
      contextIndexDoc.findings.some((f) => /Accepted ADR/.test(f.message)),
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
