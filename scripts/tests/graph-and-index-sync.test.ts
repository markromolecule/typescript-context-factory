import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { syncPrincipleRuleGraph } from "../lib/sync/graph-sync.ts";
import { renderIndexTable } from "../lib/sync/index-sync.ts";
import { validateAgentIntegrity } from "../lib/validators/agent-integrity.ts";

test("syncPrincipleRuleGraph derives principle appliesTo and body cross-references idempotently", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-graph-sync-"));
  try {
    await mkdir(path.join(rootDir, "principles"), { recursive: true });
    await mkdir(path.join(rootDir, "rules/typescript/common"), {
      recursive: true,
    });

    await writeFile(
      path.join(rootDir, "principles/kiss.md"),
      [
        "---",
        "id: factoryprinciples.kiss",
        "title: KISS",
        "appliesTo:",
        "  - rules/global/custom.md",
        "  - rules/typescript/common/stale.md",
        "---",
        "",
        "# KISS",
        "",
        "Keep code direct.",
        "",
        "## Cross-References",
        "",
        "- [Stale](../rules/typescript/common/stale.md)",
        "",
      ].join("\n"),
      "utf8",
    );

    await writeFile(
      path.join(rootDir, "rules/typescript/common/security-and-auth.md"),
      [
        "---",
        "name: security-and-auth",
        "description: Enforce server-side authorization.",
        'principles: ["principles/kiss.md"]',
        "---",
        "",
        "# Security and Authorization",
        "",
      ].join("\n"),
      "utf8",
    );

    // Dry run must report change without modifying disk.
    const dry = await syncPrincipleRuleGraph(rootDir, true);
    assert.deepEqual(dry.updatedPaths, ["principles/kiss.md"]);
    assert.match(
      await readFile(path.join(rootDir, "principles/kiss.md"), "utf8"),
      /stale\.md/,
    );

    const first = await syncPrincipleRuleGraph(rootDir);
    assert.deepEqual(first.updatedPaths, ["principles/kiss.md"]);

    const updated = await readFile(
      path.join(rootDir, "principles/kiss.md"),
      "utf8",
    );
    assert.match(updated, /rules\/global\/custom\.md/);
    assert.match(updated, /rules\/typescript\/common\/security-and-auth\.md/);
    assert.doesNotMatch(updated, /stale\.md/);
    assert.match(
      updated,
      /- \[Security and Authorization\]\(\.\.\/rules\/typescript\/common\/security-and-auth\.md\)/,
    );

    const second = await syncPrincipleRuleGraph(rootDir);
    assert.deepEqual(second.updatedPaths, []);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("validateAgentIntegrity accepts single-source AGENT.md and rejects deprecated prompts/ dir", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-agent-integrity-"));
  try {
    await mkdir(path.join(rootDir, "agents/demo-agent"), { recursive: true });
    await mkdir(path.join(rootDir, "rules/global"), { recursive: true });
    await writeFile(
      path.join(rootDir, "rules/global/1-3-1-rule.md"),
      "# Rule\n",
      "utf8",
    );

    const agentRel = "agents/demo-agent/AGENT.md";
    const raw =
      "# Demo Agent\n\nSee [1-3-1](../../rules/global/1-3-1-rule.md).\n";
    const ok = await validateAgentIntegrity(rootDir, agentRel, raw, {
      rules: ["rules/global/1-3-1-rule.md"],
    });
    assert.deepEqual(ok.findings, []);

    await mkdir(path.join(rootDir, "agents/demo-agent/prompts"), {
      recursive: true,
    });
    const legacy = await validateAgentIntegrity(rootDir, agentRel, raw, {
      rules: ["rules/global/1-3-1-rule.md"],
    });
    assert.equal(legacy.findings.length, 1);
    assert.match(legacy.findings[0]!.message, /Deprecated prompts directory/);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("renderIndexTable strips embedded relative Markdown links and escapes pipes", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-index-table-"));
  try {
    await mkdir(path.join(rootDir, "rules/global"), { recursive: true });
    await writeFile(
      path.join(rootDir, "rules/global/demo.md"),
      '---\nname: demo\ndescription: "Keep [rules](../rules/README.md) crisp \\\\ | concise."\n---\n\n# Demo\n',
      "utf8",
    );

    const table = await renderIndexTable(rootDir, "rules/global/README.md", [
      "rules/global/demo.md",
      "rules/global/missing.md",
    ]);
    assert.match(table, /\| Entry\s+\| Summary\s+\|/);
    assert.match(
      table,
      /\| \[`demo\.md`\]\(demo\.md\)\s+\| Keep rules crisp \\\\ \\\| concise\.\s+\|/,
    );
    assert.match(
      table,
      /\| \[`missing\.md`\]\(missing\.md\)\s+\| rules\/global\/missing\.md\s+\|/,
    );
    assert.doesNotMatch(table, /\.\.\/rules\/README\.md/);

    // Must ignore `/**` inside string literals when summarizing TypeScript files.
    await mkdir(path.join(rootDir, "scripts"), { recursive: true });
    await writeFile(
      path.join(rootDir, "scripts/sample.ts"),
      [
        'const GLOB = "src/**";',
        'const OTHER = "lib/**";',
        "/** Real module summary. */",
        "export const ok = true;",
      ].join("\n"),
      "utf8",
    );
    const tsTable = await renderIndexTable(rootDir, "scripts/README.md", [
      "scripts/sample.ts",
    ]);
    assert.match(tsTable, /Real module summary\./);
    assert.doesNotMatch(tsTable, /src\/\*\*/);

    await mkdir(path.join(rootDir, ".github"), { recursive: true });
    await writeFile(
      path.join(rootDir, ".github/AUTOMATION.md"),
      [
        "---",
        "title: GitHub Automation & CI Index",
        "type: index",
        "---",
        "",
        "# GitHub Automation",
        "",
        "Automated CI/CD and release workflows for this repository.",
        "",
      ].join("\n"),
      "utf8",
    );
    const rootTable = await renderIndexTable(rootDir, "README.md", [
      ".github/AUTOMATION.md",
    ]);
    assert.match(
      rootTable,
      /\[`\.github\/AUTOMATION\.md`\]\(\.github\/AUTOMATION\.md\)/,
    );
    assert.match(
      rootTable,
      /Automated CI\/CD and release workflows for this repository\./,
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
