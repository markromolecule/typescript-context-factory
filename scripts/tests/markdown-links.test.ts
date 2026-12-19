import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { pathExists } from "../lib/utils/fs.ts";
import {
  extractRelativeMarkdownLinks,
  rewritePortableMarkdownLinks,
} from "../lib/utils/markdown-links.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

test("extractRelativeMarkdownLinks ignores external URLs, anchors, and fenced code blocks", () => {
  const md = [
    "# Sample",
    "- [Rule](../.rules/global/git-commit.md#section)",
    "- [Web](https://example.com)",
    "- [Anchor](#local)",
    "```markdown",
    "[Example](./not-a-real-file.md)",
    "```",
  ].join("\n");

  assert.deepEqual(extractRelativeMarkdownLinks(md), [
    "../.rules/global/git-commit.md",
  ]);
});

test("rewritePortableMarkdownLinks emits relative paths for project-scoped submodule installs and preserves code blocks", () => {
  const hostRoot = "/repo";
  const factoryRoot = "/repo/.context-factory";
  const sourceSkillDir = path.join(factoryRoot, ".skills/productivity/context");
  const siblingSkillDir = path.join(factoryRoot, ".skills/productivity/plan");
  const destSkillsRoot = path.join(hostRoot, ".claude/skills");

  const skillNameBySourceDir = new Map([
    [sourceSkillDir, "context"],
    [siblingSkillDir, "plan"],
  ]);

  const input = [
    "---",
    "name: context",
    "compatibility: Requires .templates/CONTEXT.md and .skills/productivity/plan/SKILL.md",
    "---",
    "",
    "See [template](../../../.templates/CONTEXT.md) and [plan](../plan/SKILL.md#steps).",
    "Run `node <factory>/scripts/check-gates.ts --gate pre-plan --context CONTEXT.md`.",
    "```markdown",
    "Keep [example](../../../.templates/CONTEXT.md) and `node <factory>/scripts/check-gates.ts` untouched inside code blocks.",
    "```",
  ].join("\n");

  const output = rewritePortableMarkdownLinks(input, {
    sourceFilePath: path.join(sourceSkillDir, "SKILL.md"),
    factoryRoot,
    skillNameBySourceDir,
    destFilePath: path.join(destSkillsRoot, "context/SKILL.md"),
    destSkillsRoot,
    hostRoot,
    preferRelativeFactoryLinks: true,
  });

  assert.match(
    output,
    /compatibility: Requires \.context-factory\/\.templates\/CONTEXT\.md and \.claude\/skills\/plan\/SKILL\.md/,
  );
  assert.match(
    output,
    /\[template\]\(\.\.\/\.\.\/\.\.\/\.context-factory\/\.templates\/CONTEXT\.md\)/,
  );
  assert.match(output, /\[plan\]\(\.\.\/plan\/SKILL\.md#steps\)/);
  assert.match(
    output,
    /`node \.context-factory\/scripts\/check-gates\.ts --gate pre-plan --context CONTEXT\.md`/,
  );
  assert.match(
    output,
    /Keep \[example\]\(\.\.\/\.\.\/\.\.\/\.templates\/CONTEXT\.md\) and `node <factory>\/scripts\/check-gates\.ts` untouched inside code blocks\./,
  );
});

test("rewritePortableMarkdownLinks strips <factory>/ prefix when syncing inside the factory repo itself", () => {
  const factoryRoot = "/repo";
  const sourceSkillDir = path.join(factoryRoot, ".skills/productivity/execute");
  const destSkillsRoot = path.join(factoryRoot, ".claude/skills");

  const output = rewritePortableMarkdownLinks(
    "---\nname: execute\ncompatibility: Requires .rules/global/git-commit.md\n---\n\nRun `node <factory>/scripts/check-gates.ts --gate pre-execute --task TASK.md`.",
    {
      sourceFilePath: path.join(sourceSkillDir, "SKILL.md"),
      factoryRoot,
      skillNameBySourceDir: new Map([[sourceSkillDir, "execute"]]),
      destFilePath: path.join(destSkillsRoot, "execute/SKILL.md"),
      destSkillsRoot,
      hostRoot: factoryRoot,
      preferRelativeFactoryLinks: true,
    },
  );

  assert.match(
    output,
    /compatibility: Requires \.rules\/global\/git-commit\.md/,
  );
  assert.match(
    output,
    /`node scripts\/check-gates\.ts --gate pre-execute --task TASK\.md`/,
  );
  assert.doesNotMatch(output, /<factory>/);
});

test("rewritePortableMarkdownLinks anchors factory assets to absolute paths for global installs", () => {
  const factoryRoot = "/opt/typescript-context-factory";
  const sourceSkillDir = path.join(factoryRoot, ".skills/productivity/ship");
  const destSkillsRoot = "/home/dev/.claude/skills";

  const output = rewritePortableMarkdownLinks(
    "---\nname: ship\ncompatibility: Requires .rules/global/git-commit.md\n---\n\nFollow [git](../../../.rules/global/git-commit.md) and run `node <factory>/scripts/check-gates.ts --gate pre-ship`.",
    {
      sourceFilePath: path.join(sourceSkillDir, "SKILL.md"),
      factoryRoot,
      skillNameBySourceDir: new Map([[sourceSkillDir, "ship"]]),
      destFilePath: path.join(destSkillsRoot, "ship/SKILL.md"),
      destSkillsRoot,
      preferRelativeFactoryLinks: false,
    },
  );

  assert.match(
    output,
    /compatibility: Requires \/opt\/typescript-context-factory\/\.rules\/global\/git-commit\.md/,
  );
  assert.match(
    output,
    /\[git\]\(\/opt\/typescript-context-factory\/\.rules\/global\/git-commit\.md\)/,
  );
  assert.match(
    output,
    /`node \/opt\/typescript-context-factory\/scripts\/check-gates\.ts --gate pre-ship`/,
  );
});

test("sync-skills.ts --clean prunes stale managed files and preserves host-owned custom skills", async () => {
  const hostDir = await mkdtemp(path.join(os.tmpdir(), "cf-sync-e2e-"));
  try {
    const claudeSkillsDir = path.join(hostDir, ".claude/skills");
    const customSkillFile = path.join(claudeSkillsDir, "host-custom/SKILL.md");
    const staleManagedFile = path.join(
      claudeSkillsDir,
      "obsolete-skill/SKILL.md",
    );
    const outsideSentinel = path.join(hostDir, "keep-me.txt");

    await mkdir(path.dirname(customSkillFile), { recursive: true });
    await mkdir(path.dirname(staleManagedFile), { recursive: true });
    await writeFile(customSkillFile, "# Host Custom Skill\n", "utf8");
    await writeFile(staleManagedFile, "# Obsolete Factory Skill\n", "utf8");
    await writeFile(outsideSentinel, "do not delete\n", "utf8");
    await writeFile(
      path.join(claudeSkillsDir, ".factory-sync-manifest.json"),
      JSON.stringify({
        version: 1,
        managedSkills: ["obsolete-skill"],
        managedFiles: ["obsolete-skill/SKILL.md", "../../keep-me.txt"],
      }),
      "utf8",
    );

    const syncScript = path.join(
      resolveFactoryRoot(),
      "scripts/sync-skills.ts",
    );
    execFileSync(
      process.execPath,
      [syncScript, "--targets", "claude", "--clean"],
      { cwd: hostDir, encoding: "utf8" },
    );

    assert.equal(await pathExists(staleManagedFile), false);
    assert.equal(await pathExists(path.dirname(staleManagedFile)), false);
    assert.equal(await pathExists(customSkillFile), true);
    assert.equal(await pathExists(outsideSentinel), true);
    assert.equal(
      await pathExists(path.join(claudeSkillsDir, "context/SKILL.md")),
      true,
    );

    const manifestRaw = await readFile(
      path.join(claudeSkillsDir, ".factory-sync-manifest.json"),
      "utf8",
    );
    assert.match(manifestRaw, /"context"/);

    const syncedExecuteSkill = await readFile(
      path.join(claudeSkillsDir, "execute/SKILL.md"),
      "utf8",
    );
    assert.doesNotMatch(syncedExecuteSkill, /<factory>/);
    assert.match(syncedExecuteSkill, /scripts\/check-gates\.ts/);
  } finally {
    await rm(hostDir, { recursive: true, force: true });
  }
});
