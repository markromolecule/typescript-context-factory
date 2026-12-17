#!/usr/bin/env node
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { listSkillFiles } from "./lib/loaders/document-discovery.ts";
import {
  ALL_TARGET_IDS,
  parseTargetList,
  resolveTargetSkillsDir,
} from "./lib/targets.ts";
import { toPosix, walkFiles } from "./lib/utils/fs.ts";
import { rewritePortableMarkdownLinks } from "./lib/utils/markdown-links.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

interface DiscoveredSkill {
  readonly name: string;
  readonly sourceDir: string;
}

const HELP_TEXT = [
  "sync-skills.ts — Export flat factory skills with portable links to AI client folders",
  "",
  "Usage:",
  "  node scripts/sync-skills.ts [--global] [--targets <list>] [--dry-run]",
  "",
  "Options:",
  `  --targets <list>   Comma-separated targets: ${ALL_TARGET_IDS.join(", ")}, or all (default: codex,claude)`,
  "  --global           Sync into user home (~) so skills work in every repo",
  "  --dry-run          Print planned file writes without modifying disk",
  "  -h, --help         Show this help message",
  "",
  "Examples:",
  "  node scripts/sync-skills.ts --targets codex,claude --dry-run",
  "  node scripts/sync-skills.ts --global --targets all",
].join("\n");

async function discoverSkills(factoryRoot: string): Promise<DiscoveredSkill[]> {
  const skillFiles = await listSkillFiles(path.join(factoryRoot, ".skills"));
  return skillFiles.map((skillFile) => {
    const sourceDir = path.dirname(skillFile);
    return {
      name: path.basename(sourceDir),
      sourceDir,
    };
  });
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      targets: { type: "string", default: "codex,claude" },
      global: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const factoryRoot = resolveFactoryRoot();
  const cwd = process.cwd();
  const targets = parseTargetList(values.targets);
  const skills = await discoverSkills(factoryRoot);
  const skillNameBySourceDir = new Map(
    skills.map((skill) => [skill.sourceDir, skill.name]),
  );

  // Deduplicate targets sharing the same project directory (e.g. codex & antigravity).
  const visitedDirs = new Set<string>();
  let filesWritten = 0;

  for (const target of targets) {
    const destSkillsRoot = resolveTargetSkillsDir(target, values.global, cwd);
    if (visitedDirs.has(destSkillsRoot)) {
      continue;
    }
    visitedDirs.add(destSkillsRoot);

    console.log(
      `${values["dry-run"] ? "[dry-run] " : ""}Syncing ${skills.length} skills for ${target.label} -> ${destSkillsRoot}`,
    );

    for (const skill of skills) {
      const skillFiles = await walkFiles(skill.sourceDir, () => true);
      for (const sourceFile of skillFiles) {
        const relWithinSkill = path.relative(skill.sourceDir, sourceFile);
        const destFile = path.join(destSkillsRoot, skill.name, relWithinSkill);

        if (values["dry-run"]) {
          console.log(`  • ${skill.name}/${toPosix(relWithinSkill)}`);
          filesWritten += 1;
          continue;
        }

        await mkdir(path.dirname(destFile), { recursive: true });
        const raw = await readFile(sourceFile, "utf8");
        const output = sourceFile.endsWith(".md")
          ? rewritePortableMarkdownLinks(raw, {
              sourceFilePath: sourceFile,
              factoryRoot,
              skillNameBySourceDir,
              destFilePath: destFile,
              destSkillsRoot,
            })
          : raw;
        await writeFile(destFile, output, "utf8");
        filesWritten += 1;
      }
    }
  }

  console.log(
    `\nDone: ${filesWritten} file(s) ${values["dry-run"] ? "planned" : "synced"}.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
