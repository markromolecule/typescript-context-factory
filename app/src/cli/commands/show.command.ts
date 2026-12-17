import { readFile } from "node:fs/promises";
import path from "node:path";

import { collectAssets, type AssetKind } from "../../loaders/asset-catalog.js";
import type { CliCommand, CliContext } from "../types.js";

/** Maps singular and plural CLI arguments to canonical `AssetKind` values. */
const KIND_MAP: Readonly<Record<string, AssetKind>> = {
  skill: "skills",
  skills: "skills",
  rule: "rules",
  rules: "rules",
  principle: "principles",
  principles: "principles",
  agent: "agents",
  agents: "agents",
  template: "templates",
  templates: "templates",
  eval: "evals",
  evals: "evals",
};

/**
 * CLI command (`ctx show`) that writes the raw contents of a named factory
 * asset directly to stdout for quick inspection or piping into AI tools.
 */
export const showCommand: CliCommand = {
  name: "show",
  summary: "Print a skill, rule, principle, agent, template, or eval to stdout",
  usage: "show <skill|rule|principle|agent|template|eval> <name>",
  details: [
    "Examples:",
    "  ctx show skill context",
    "  ctx show rule controllers-and-routes",
    "  ctx show template CONTEXT",
  ].join("\n"),

  async run(args: readonly string[], ctx: CliContext): Promise<number> {
    const rawKind = args[0]?.toLowerCase();
    const query = args[1];

    if (rawKind === undefined || query === undefined) {
      console.error(
        "Usage: ctx show <skill|rule|principle|agent|template|eval> <name>",
      );
      return 1;
    }

    const kind = KIND_MAP[rawKind];
    if (kind === undefined) {
      console.error(
        `Unknown kind "${rawKind}". Use: skill, rule, principle, agent, template, or eval.`,
      );
      return 1;
    }

    const assets = await collectAssets(ctx.factoryRoot, kind);
    const normalized = query.toLowerCase();
    const match = assets.find(
      (item) =>
        item.name.toLowerCase() === normalized ||
        item.path.toLowerCase().endsWith(normalized),
    );

    if (match === undefined) {
      console.error(
        `No ${rawKind} named "${query}". Available: ${assets.map((a) => a.name).join(", ")}.`,
      );
      return 1;
    }

    const content = await readFile(
      path.join(ctx.factoryRoot, match.path),
      "utf8",
    );
    process.stdout.write(content);
    return 0;
  },
};
