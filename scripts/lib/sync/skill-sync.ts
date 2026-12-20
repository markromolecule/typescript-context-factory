import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import { listSkillFiles } from "../loaders/document-discovery.ts";
import { resolveTargetSkillsDir, type AgentTarget } from "../targets.ts";
import { pathExists, toPosix, walkFiles } from "../utils/fs.ts";
import { rewritePortableMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringListField } from "../utils/records.ts";

export const SYNC_MANIFEST_FILENAME = ".factory-sync-manifest.json";

interface DiscoveredSkill {
  readonly name: string;
  readonly sourceDir: string;
}

interface SyncManifest {
  readonly version: 1;
  readonly managedSkills: readonly string[];
  readonly managedFiles: readonly string[];
}

export interface SyncSkillsOptions {
  readonly factoryRoot: string;
  readonly cwd: string;
  readonly targets: readonly AgentTarget[];
  readonly global: boolean;
  readonly clean: boolean;
  readonly dryRun: boolean;
  readonly log?: (line: string) => void;
}

export interface SyncSkillsSummary {
  readonly skillCount: number;
  readonly destinations: readonly string[];
  readonly filesWritten: number;
  readonly filesRemoved: number;
}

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
    return { name: path.basename(sourceDir), sourceDir };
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
    const parsed: unknown = JSON.parse(await readFile(manifestPath, "utf8"));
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
  log: (line: string) => void,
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
    if (
      !isPathInsideOrEqual(destSkillsRoot, resolved) ||
      !(await pathExists(resolved))
    ) {
      continue;
    }

    if (dryRun) {
      log(`  - [clean] ${oldRelFile}`);
    } else {
      await rm(resolved, { force: true });
      dirsToCheck.add(path.dirname(resolved));
    }
    filesRemoved += 1;
  }

  if (!dryRun) {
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

/**
 * Exports all flat factory skills into the requested AI client destinations
 * with rewritten portable links and manifest-scoped `--clean` pruning.
 */
export async function syncSkills(
  options: SyncSkillsOptions,
): Promise<SyncSkillsSummary> {
  const log = options.log ?? (() => {});
  const skills = await discoverSkills(options.factoryRoot);
  const skillNameBySourceDir = new Map(
    skills.map((skill) => [skill.sourceDir, skill.name]),
  );
  const preferRelativeFactoryLinks =
    !options.global && isPathInsideOrEqual(options.cwd, options.factoryRoot);

  const visitedDirs = new Set<string>();
  const destinations: string[] = [];
  let filesWritten = 0;
  let filesRemoved = 0;

  for (const target of options.targets) {
    const destSkillsRoot = resolveTargetSkillsDir(
      target,
      options.global,
      options.cwd,
    );
    if (visitedDirs.has(destSkillsRoot)) {
      continue;
    }
    visitedDirs.add(destSkillsRoot);
    destinations.push(destSkillsRoot);

    const previousManifest = options.clean
      ? await readPreviousManifest(destSkillsRoot)
      : undefined;
    const syncedRelFiles = new Set<string>();

    log(
      `${options.dryRun ? "[dry-run] " : ""}Syncing ${skills.length} skills for ${target.label} -> ${destSkillsRoot}`,
    );

    for (const skill of skills) {
      const skillFiles = await walkFiles(skill.sourceDir, () => true);
      for (const sourceFile of skillFiles) {
        const relWithinSkill = path.relative(skill.sourceDir, sourceFile);
        const relInDest = toPosix(path.join(skill.name, relWithinSkill));
        const destFile = path.join(destSkillsRoot, skill.name, relWithinSkill);
        syncedRelFiles.add(relInDest);

        if (options.dryRun) {
          log(`  • ${relInDest}`);
          filesWritten += 1;
          continue;
        }

        await mkdir(path.dirname(destFile), { recursive: true });
        const raw = await readFile(sourceFile, "utf8");
        const output = sourceFile.endsWith(".md")
          ? rewritePortableMarkdownLinks(raw, {
              sourceFilePath: sourceFile,
              factoryRoot: options.factoryRoot,
              skillNameBySourceDir,
              destFilePath: destFile,
              destSkillsRoot,
              hostRoot: options.cwd,
              preferRelativeFactoryLinks,
            })
          : raw;
        await writeFile(destFile, output, "utf8");
        filesWritten += 1;
      }
    }

    if (options.clean) {
      filesRemoved += await pruneStaleManagedEntries(
        destSkillsRoot,
        previousManifest,
        syncedRelFiles,
        options.dryRun,
        log,
      );
    }

    const nextManifest: SyncManifest = {
      version: 1,
      managedSkills: skills.map((skill) => skill.name).sort(),
      managedFiles: [...syncedRelFiles].sort(),
    };

    if (options.dryRun) {
      log(`  • ${SYNC_MANIFEST_FILENAME}`);
    } else {
      await mkdir(destSkillsRoot, { recursive: true });
      await writeFile(
        path.join(destSkillsRoot, SYNC_MANIFEST_FILENAME),
        `${JSON.stringify(nextManifest, null, 2)}\n`,
        "utf8",
      );
    }
  }

  return {
    skillCount: skills.length,
    destinations,
    filesWritten,
    filesRemoved,
  };
}
