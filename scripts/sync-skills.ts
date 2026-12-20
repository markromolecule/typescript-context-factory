#!/usr/bin/env node
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { listSkillFiles } from "./lib/loaders/document-discovery.ts";
import {
  ALL_TARGET_IDS,
  parseTargetList,
  resolveTargetSkillsDir,
} from "./lib/targets.ts";
import { pathExists, toPosix, walkFiles } from "./lib/utils/fs.ts";
import { rewritePortableMarkdownLinks } from "./lib/utils/markdown-links.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";
import { FACTORY_LAYOUT } from "./lib/config/layout.ts";
import { getStringListField } from "./lib/utils/records.ts";

const SYNC_MANIFEST_FILENAME = ".factory-sync-manifest.json";

interface DiscoveredSkill {
  readonly name: string;
  readonly sourceDir: string;
}

interface SyncManifest {
  readonly version: 1;
  readonly managedSkills: readonly string[];
  readonly managedFiles: readonly string[];
}

const HELP_TEXT = [
  "sync-skills.ts — Export flat factory skills with portable links to AI client folders",
  "",
  "Usage:",
  "  node scripts/sync-skills.ts [--global] [--targets <list>] [--clean] [--dry-run]",
  "",
  "Options:",
  `  --targets <list>   Comma-separated targets: ${ALL_TARGET_IDS.join(", ")}, or all (default: codex,claude)`,
  "  --global           Sync into user home (~) so skills work in every repo",
  "  --clean            Prune stale factory-managed files/skills tracked in .factory-sync-manifest.json",
  "  --dry-run          Print planned file writes and deletions without modifying disk",
  "  -h, --help         Show this help message",
  "",
  "Examples:",
  "  node scripts/sync-skills.ts --targets codex,claude --clean --dry-run",
  "  node scripts/sync-skills.ts --global --targets all",
].join("\n");

/**
 * Returns true when `candidate` is identical to or nested inside `parentDir`.
 */
function isPathInsideOrEqual(parentDir: string, candidate: string): boolean {
  const rel = path.relative(parentDir, candidate);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

async function discoverSkills(factoryRoot: string): Promise<DiscoveredSkill[]> {
  const skillFiles = await listSkillFiles(
    path.join(factoryRoot, FACTORY_LAYOUT.roots.skills),
  );
  return skillFiles.map((skillFile) => {
    const sourceDir = path.dirname(skillFile);
    return {
      name: path.basename(sourceDir),
      sourceDir,
    };
  });
}

async function readPreviousManifest(
  destSkillsRoot: string,
): Promise<SyncManifest | undefined> {
  const manifestPath = path.join(destSkillsRoot, SYNC_MANIFEST_FILENAME);
  if (!(await pathExists(manifestPath))) {
    return undefined;
  }
  try {
    const raw = await readFile(manifestPath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    return {
      version: 1,
      managedSkills: getStringListField(parsed, "managedSkills"),
      managedFiles: getStringListField(parsed, "managedFiles"),
    };
  } catch {
    return undefined;
  }
}

async function removeEmptyDirIfManaged(dirPath: string): Promise<void> {
  if (!(await pathExists(dirPath))) {
    return;
  }
  const entries = await readdir(dirPath);
  if (entries.length === 0) {
    await rm(dirPath, { recursive: true, force: true });
  }
}

async function pruneStaleManagedEntries(
  destSkillsRoot: string,
  previous: SyncManifest | undefined,
  currentFiles: ReadonlySet<string>,
  dryRun: boolean,
): Promise<number> {
  if (previous === undefined) {
    return 0;
  }

  let filesRemoved = 0;
  const dirsToCheck = new Set<string>();

  for (const oldRelFile of previous.managedFiles) {
    if (currentFiles.has(oldRelFile)) {
      continue;
    }
    const resolved = path.resolve(destSkillsRoot, oldRelFile);
    if (!isPathInsideOrEqual(destSkillsRoot, resolved)) {
      continue;
    }
    if (!(await pathExists(resolved))) {
      continue;
    }

    if (dryRun) {
      console.log(`  - [clean] ${oldRelFile}`);
    } else {
      await rm(resolved, { force: true });
      dirsToCheck.add(path.dirname(resolved));
    }
    filesRemoved += 1;
  }

  if (!dryRun) {
    // Clean empty nested subdirectories first, then empty previously managed skill roots.
    const sortedDirs = [...dirsToCheck].sort((a, b) => b.length - a.length);
    for (const dirPath of sortedDirs) {
      let current = dirPath;
      while (
        current !== destSkillsRoot &&
        isPathInsideOrEqual(destSkillsRoot, current)
      ) {
        await removeEmptyDirIfManaged(current);
        current = path.dirname(current);
      }
    }
    for (const skillName of previous.managedSkills) {
      const skillRoot = path.resolve(destSkillsRoot, skillName);
      if (isPathInsideOrEqual(destSkillsRoot, skillRoot)) {
        await removeEmptyDirIfManaged(skillRoot);
      }
    }
  }

  return filesRemoved;
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      targets: { type: "string", default: "codex,claude" },
      global: { type: "boolean", default: false },
      clean: { type: "boolean", default: false },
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
  const preferRelativeFactoryLinks =
    !values.global && isPathInsideOrEqual(cwd, factoryRoot);

  // Deduplicate targets sharing the same project directory (e.g. codex & antigravity).
  const visitedDirs = new Set<string>();
  let filesWritten = 0;
  let filesRemoved = 0;

  for (const target of targets) {
    const destSkillsRoot = resolveTargetSkillsDir(target, values.global, cwd);
    if (visitedDirs.has(destSkillsRoot)) {
      continue;
    }
    visitedDirs.add(destSkillsRoot);

    const previousManifest = values.clean
      ? await readPreviousManifest(destSkillsRoot)
      : undefined;
    const syncedRelFiles = new Set<string>();

    console.log(
      `${values["dry-run"] ? "[dry-run] " : ""}Syncing ${skills.length} skills for ${target.label} -> ${destSkillsRoot}`,
    );

    for (const skill of skills) {
      const skillFiles = await walkFiles(skill.sourceDir, () => true);
      for (const sourceFile of skillFiles) {
        const relWithinSkill = path.relative(skill.sourceDir, sourceFile);
        const relInDest = toPosix(path.join(skill.name, relWithinSkill));
        const destFile = path.join(destSkillsRoot, skill.name, relWithinSkill);
        syncedRelFiles.add(relInDest);

        if (values["dry-run"]) {
          console.log(`  • ${relInDest}`);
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
              hostRoot: cwd,
              preferRelativeFactoryLinks,
            })
          : raw;
        await writeFile(destFile, output, "utf8");
        filesWritten += 1;
      }
    }

    if (values.clean) {
      filesRemoved += await pruneStaleManagedEntries(
        destSkillsRoot,
        previousManifest,
        syncedRelFiles,
        values["dry-run"],
      );
    }

    const nextManifest: SyncManifest = {
      version: 1,
      managedSkills: skills.map((skill) => skill.name).sort(),
      managedFiles: [...syncedRelFiles].sort(),
    };

    if (values["dry-run"]) {
      console.log(`  • ${SYNC_MANIFEST_FILENAME}`);
    } else {
      await mkdir(destSkillsRoot, { recursive: true });
      await writeFile(
        path.join(destSkillsRoot, SYNC_MANIFEST_FILENAME),
        `${JSON.stringify(nextManifest, null, 2)}\n`,
        "utf8",
      );
    }
  }

  const cleanSummary =
    values.clean || filesRemoved > 0
      ? `, ${filesRemoved} stale file(s) ${values["dry-run"] ? "planned for removal" : "removed"}`
      : "";
  console.log(
    `\nDone: ${filesWritten} file(s) ${values["dry-run"] ? "planned" : "synced"}${cleanSummary}.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
