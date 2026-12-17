import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { listSkillFiles } from "../../loaders/document-discovery.js";
import { toPosix, walkFiles } from "../../utils/fs.js";
import { rewritePortableMarkdownLinks } from "../../utils/markdown-links.js";
import {
  ALL_TARGET_IDS,
  parseTargetList,
  resolveTargetSkillsDir,
} from "../targets.js";
import type { CliCommand, CliContext } from "../types.js";

interface DiscoveredSkill {
  readonly name: string;
  readonly sourceDir: string;
}

/**
 * Discovers canonical skill directories under `.skills/` and derives each
 * skill's flat directory name (e.g. `context`, `plan`, `refactor`).
 */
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

/**
 * CLI command (`ctx install`) that exports skills into flat discovery folders
 * for Codex, Claude Code, Cursor, Antigravity, and Gemini CLI while rewriting
 * relative Markdown links so exported skills stay portable across any repo.
 */
export const installCommand: CliCommand = {
  name: "install",
  summary:
    "Expose factory skills to Codex, Claude Code, Cursor, Antigravity, or Gemini CLI",
  usage: "install [--global] [--targets <list>] [--dry-run]",
  details: [
    "Options:",
    `  --targets <list>   Comma-separated targets: ${ALL_TARGET_IDS.join(", ")}, or all (default: codex,claude)`,
    "  --global           Install into user home (~) so skills work in every repo",
    "  --dry-run          Print planned file writes without modifying disk",
    "",
    "Examples:",
    "  ctx install --global --targets all",
    "  ctx install --targets codex,claude --dry-run",
  ].join("\n"),

  async run(args: readonly string[], ctx: CliContext): Promise<number> {
    const { values } = parseArgs({
      args: [...args],
      options: {
        targets: { type: "string", default: "codex,claude" },
        global: { type: "boolean", default: false },
        "dry-run": { type: "boolean", default: false },
      },
      allowPositionals: false,
    });

    const targets = parseTargetList(values.targets);
    const skills = await discoverSkills(ctx.factoryRoot);
    const skillNameBySourceDir = new Map(
      skills.map((skill) => [skill.sourceDir, skill.name]),
    );

    // Deduplicate targets sharing the same project directory (e.g. codex & antigravity).
    const visitedDirs = new Set<string>();
    let filesWritten = 0;

    for (const target of targets) {
      const destSkillsRoot = resolveTargetSkillsDir(
        target,
        values.global,
        ctx.cwd,
      );
      if (visitedDirs.has(destSkillsRoot)) {
        continue;
      }
      visitedDirs.add(destSkillsRoot);

      console.log(
        `${values["dry-run"] ? "[dry-run] " : ""}Installing ${skills.length} skills for ${target.label} -> ${destSkillsRoot}`,
      );

      for (const skill of skills) {
        const skillFiles = await walkFiles(skill.sourceDir, () => true);
        for (const sourceFile of skillFiles) {
          const relWithinSkill = path.relative(skill.sourceDir, sourceFile);
          const destFile = path.join(
            destSkillsRoot,
            skill.name,
            relWithinSkill,
          );

          if (values["dry-run"]) {
            console.log(`  • ${skill.name}/${toPosix(relWithinSkill)}`);
            filesWritten += 1;
            continue;
          }

          await mkdir(path.dirname(destFile), { recursive: true });
          const raw = await readFile(sourceFile, "utf8");
          // Rewrite links in Markdown files so cross-skill and factory references resolve anywhere.
          const output = sourceFile.endsWith(".md")
            ? rewritePortableMarkdownLinks(raw, {
                sourceFilePath: sourceFile,
                factoryRoot: ctx.factoryRoot,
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
      `\nDone: ${filesWritten} file(s) ${values["dry-run"] ? "planned" : "installed"}.`,
    );
    return 0;
  },
};
