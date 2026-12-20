import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  bootstrapHostRepository,
  HOST_BLOCK_START,
} from "../lib/sync/host-bootstrap.ts";
import { parseTargetList } from "../lib/targets.ts";
import { pathExists } from "../lib/utils/fs.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

test("bootstrapHostRepository creates AGENTS.md, CLAUDE.md, and synced skills idempotently", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-boot-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    const dry = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
      dryRun: true,
    });
    assert.equal(dry.agentsMd, "created");
    assert.equal(dry.claudeMd, "created");
    assert.equal(await pathExists(path.join(hostRoot, "AGENTS.md")), false);

    const first = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(first.agentsMd, "created");
    assert.equal(first.claudeMd, "created");
    assert.ok(first.skills.filesWritten > 0);
    assert.equal(
      await pathExists(path.join(hostRoot, ".agents/skills/context/SKILL.md")),
      true,
    );
    assert.equal(
      await readFile(path.join(hostRoot, "CLAUDE.md"), "utf8"),
      "@AGENTS.md\n",
    );

    const second = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(second.agentsMd, "unchanged");
    assert.equal(second.claudeMd, "unchanged");
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository preserves custom host AGENTS.md and CLAUDE.md without overwriting", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-custom-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    await writeFile(
      path.join(hostRoot, "AGENTS.md"),
      "# Custom Repo Rules\n\nKeep billing isolated.\n",
      "utf8",
    );
    await writeFile(
      path.join(hostRoot, "CLAUDE.md"),
      "# Custom Claude instructions\n",
      "utf8",
    );

    const res = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("claude"),
    });
    assert.equal(res.agentsMd, "updated");
    assert.equal(res.claudeMd, "skipped");
    assert.equal(res.warnings.length, 1);

    const agentsContent = await readFile(
      path.join(hostRoot, "AGENTS.md"),
      "utf8",
    );
    assert.match(agentsContent, /Keep billing isolated\./);
    assert.equal(
      agentsContent.split(HOST_BLOCK_START).length - 1,
      1,
      "Expected exactly one managed context-factory block",
    );
    assert.equal(
      await readFile(path.join(hostRoot, "CLAUDE.md"), "utf8"),
      "# Custom Claude instructions\n",
    );
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository updates an existing marked block in place without duplicating", async () => {
  const hostRoot = await mkdtemp(path.join(os.tmpdir(), "cf-host-update-"));
  const factoryRoot = resolveFactoryRoot();
  try {
    await writeFile(
      path.join(hostRoot, "AGENTS.md"),
      [
        "# Top Custom",
        "",
        HOST_BLOCK_START,
        "stale managed content",
        "<!-- context-factory:end -->",
        "",
        "## Bottom Custom",
        "",
      ].join("\n"),
      "utf8",
    );

    const res = await bootstrapHostRepository({
      factoryRoot,
      hostRoot,
      targets: parseTargetList("codex"),
    });
    assert.equal(res.agentsMd, "updated");

    const updated = await readFile(path.join(hostRoot, "AGENTS.md"), "utf8");
    assert.match(updated, /# Top Custom/);
    assert.match(updated, /## Bottom Custom/);
    assert.doesNotMatch(updated, /stale managed content/);
    assert.equal(updated.split(HOST_BLOCK_START).length - 1, 1);
  } finally {
    await rm(hostRoot, { recursive: true, force: true });
  }
});

test("bootstrapHostRepository refuses to run against the factory repo root itself", async () => {
  const factoryRoot = resolveFactoryRoot();
  await assert.rejects(
    bootstrapHostRepository({
      factoryRoot,
      hostRoot: factoryRoot,
      targets: parseTargetList("codex"),
    }),
    /must be run from a host repository root/,
  );
});
