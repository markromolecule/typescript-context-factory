import path from "node:path";

import { collectAssets } from "../../loaders/asset-catalog.js";
import { validateContextRepository } from "../../loaders/context-loader.js";
import { pathExists } from "../../utils/fs.js";
import {
  AGENT_TARGETS,
  ALL_TARGET_IDS,
  resolveTargetSkillsDir,
} from "../targets.js";
import type { CliCommand, CliContext } from "../types.js";

/**
 * CLI command (`ctx doctor`) that checks factory schema/skill health and
 * reports installation coverage across all supported global agent targets.
 */
export const doctorCommand: CliCommand = {
  name: "doctor",
  summary: "Check factory health and installed skill targets",
  usage: "doctor",
  details: [
    "Verifies:",
    "  • JSON Schema compilation and skill/agent integrity in the factory repo",
    "  • Installed skill presence across global agent discovery directories",
  ].join("\n"),

  async run(_args: readonly string[], ctx: CliContext): Promise<number> {
    console.log(`Factory root: ${ctx.factoryRoot}`);
    console.log(`Working dir:  ${ctx.cwd}\n`);

    const summary = await validateContextRepository(ctx.factoryRoot);
    const skillDocs = summary.documents.filter((doc) => doc.kind === "skill");
    const brokenSkills = skillDocs.filter((doc) => !doc.valid);

    console.log(
      `Schemas: ${summary.schemasLoaded.length} loaded, ${summary.schemaErrors.length} errors`,
    );
    console.log(
      `Skills:  ${skillDocs.length} found, ${brokenSkills.length} with integrity findings`,
    );

    const skills = await collectAssets(ctx.factoryRoot, "skills");
    const skillNames = skills.map((skill) => skill.name);

    console.log("\nInstalled skill discovery paths (global ~):");
    for (const id of ALL_TARGET_IDS) {
      const target = AGENT_TARGETS[id];
      const dir = resolveTargetSkillsDir(target, true, ctx.cwd);
      const installed: string[] = [];

      for (const name of skillNames) {
        if (await pathExists(path.join(dir, name, "SKILL.md"))) {
          installed.push(name);
        }
      }

      const status =
        installed.length > 0
          ? `${installed.length}/${skillNames.length} (${installed.join(", ")})`
          : "not installed";
      console.log(`  • ${target.id.padEnd(12)} ${dir} — ${status}`);
    }

    if (summary.schemaErrors.length > 0 || brokenSkills.length > 0) {
      console.error("\nRun `ctx validate` for detailed findings.");
      return 1;
    }

    return 0;
  },
};
