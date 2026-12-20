import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { scaffoldArtifact } from "../lib/scaffolding.ts";

test("scaffoldArtifact creates every supported artifact with its companions", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-scaffold-"));
  try {
    await cp(
      path.resolve("templates/ADR.md"),
      path.join(rootDir, "templates/ADR.md"),
      { recursive: true },
    ).catch(async () => {
      const { mkdir } = await import("node:fs/promises");
      await mkdir(path.join(rootDir, "templates"), { recursive: true });
      await cp(
        path.resolve("templates/ADR.md"),
        path.join(rootDir, "templates/ADR.md"),
      );
    });

    const skill = await scaffoldArtifact({
      rootDir,
      kind: "skill",
      slug: "new-skill",
    });
    assert.deepEqual(skill.createdPaths, [
      "skills/productivity/new-skill/SKILL.md",
      "skills/productivity/new-skill/agents/openai.yaml",
    ]);
    assert.match(
      await readFile(path.join(rootDir, skill.createdPaths[0]!), "utf8"),
      /name: new-skill/,
    );

    const globalRule = await scaffoldArtifact({
      rootDir,
      kind: "rule",
      slug: "new-rule",
      date: "2026-12-20",
    });
    assert.equal(globalRule.createdPaths[0], "rules/global/new-rule.md");
    const typescriptRule = await scaffoldArtifact({
      rootDir,
      kind: "rule",
      slug: "new-typescript-rule",
      domain: "common",
      date: "2026-12-20",
    });
    assert.equal(
      typescriptRule.createdPaths[0],
      "rules/typescript/common/new-typescript-rule.md",
    );
    const agent = await scaffoldArtifact({
      rootDir,
      kind: "agent",
      slug: "new-agent",
    });
    assert.deepEqual(agent.createdPaths, ["agents/new-agent/AGENT.md"]);
    const principle = await scaffoldArtifact({
      rootDir,
      kind: "principle",
      slug: "new-principle",
      date: "2026-12-20",
    });
    assert.equal(principle.createdPaths[0], "principles/new-principle.md");
    const adr = await scaffoldArtifact({
      rootDir,
      kind: "adr",
      slug: "new-decision",
      date: "2026-12-20",
    });
    assert.equal(adr.createdPaths[0], "docs/adr/ADR-0001-new-decision.md");
    assert.match(
      await readFile(path.join(rootDir, adr.createdPaths[0]!), "utf8"),
      /ADR-0001: New Decision/,
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("scaffoldArtifact rejects invalid names and collisions without overwriting", async () => {
  const rootDir = await mkdtemp(path.join(os.tmpdir(), "cf-scaffold-safe-"));
  try {
    await assert.rejects(
      scaffoldArtifact({ rootDir, kind: "agent", slug: "../escape" }),
      /lowercase kebab-case/,
    );
    const first = await scaffoldArtifact({
      rootDir,
      kind: "principle",
      slug: "existing",
      date: "2026-12-20",
    });
    const original = await readFile(
      path.join(rootDir, first.createdPaths[0]!),
      "utf8",
    );
    await assert.rejects(
      scaffoldArtifact({
        rootDir,
        kind: "principle",
        slug: "existing",
        date: "2026-12-20",
      }),
      /Refusing to overwrite/,
    );
    assert.equal(
      await readFile(path.join(rootDir, first.createdPaths[0]!), "utf8"),
      original,
    );
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
