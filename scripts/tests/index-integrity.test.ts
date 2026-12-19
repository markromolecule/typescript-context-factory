import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import type { DocumentValidationResult } from "../lib/types/validation.ts";
import { checkRootAgentInstructionLinks } from "../lib/validators/index-integrity.ts";

function makeRootDoc(): DocumentValidationResult {
  return {
    filePath: "README.md",
    kind: "index",
    schemaPath: "schemas/index.schema.json",
    valid: true,
    findings: [],
  };
}

test("checkRootAgentInstructionLinks passes when AGENTS.md and CLAUDE.md links exist", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "cf-agent-links-"));
  try {
    await writeFile(path.join(tempRoot, "README.md"), "# Root\n", "utf8");
    await writeFile(
      path.join(tempRoot, "AGENTS.md"),
      [
        "See [README](./README.md#top) and [Web](https://example.com).",
        "```markdown",
        "Ignore [example](./nonexistent-in-codeblock.md) in code blocks.",
        "```",
      ].join("\n"),
      "utf8",
    );
    await writeFile(
      path.join(tempRoot, "CLAUDE.md"),
      "@AGENTS.md\n\nSee [`AGENTS.md`](./AGENTS.md).\n",
      "utf8",
    );

    const rootDoc = makeRootDoc();
    await checkRootAgentInstructionLinks(
      tempRoot,
      new Map([["README.md", rootDoc]]),
    );

    assert.equal(rootDoc.valid, true);
    assert.deepEqual(rootDoc.findings, []);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test("checkRootAgentInstructionLinks flags broken relative links in AGENTS.md and CLAUDE.md", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "cf-agent-broken-"));
  try {
    await writeFile(
      path.join(tempRoot, "AGENTS.md"),
      "Broken [missing](./does-not-exist.md).\n",
      "utf8",
    );
    await writeFile(
      path.join(tempRoot, "CLAUDE.md"),
      "Broken [ghost](./missing-agent.md).\n",
      "utf8",
    );

    const rootDoc = makeRootDoc();
    await checkRootAgentInstructionLinks(
      tempRoot,
      new Map([["README.md", rootDoc]]),
    );

    assert.equal(rootDoc.valid, false);
    assert.equal(rootDoc.findings.length, 2);
    assert.equal(
      rootDoc.findings[0]?.instancePath,
      "/agent-instructions/AGENTS.md",
    );
    assert.match(rootDoc.findings[0]?.message ?? "", /does-not-exist\.md/);
    assert.equal(
      rootDoc.findings[1]?.instancePath,
      "/agent-instructions/CLAUDE.md",
    );
    assert.match(rootDoc.findings[1]?.message ?? "", /missing-agent\.md/);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test("checkRootAgentInstructionLinks ignores absent optional root instruction files", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "cf-agent-empty-"));
  try {
    const rootDoc = makeRootDoc();
    await checkRootAgentInstructionLinks(
      tempRoot,
      new Map([["README.md", rootDoc]]),
    );

    assert.equal(rootDoc.valid, true);
    assert.deepEqual(rootDoc.findings, []);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});
