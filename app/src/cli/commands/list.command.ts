import { parseArgs } from "node:util";

import {
  collectAssets,
  VALID_ASSET_KINDS,
  type AssetEntry,
  type AssetKind,
} from "../../loaders/asset-catalog.js";
import type { CliCommand, CliContext } from "../types.js";

/**
 * CLI command (`ctx list`) that enumerates factory assets for either humans
 * (grouped text) or downstream tools/agents (`--json`).
 */
export const listCommand: CliCommand = {
  name: "list",
  summary:
    "List available skills, rules, principles, agents, templates, or evals",
  usage: "list [skills|rules|principles|agents|templates|evals] [--json]",
  details: [
    "Options:",
    "  --json   Output structured JSON instead of human-readable text",
    "",
    "Examples:",
    "  ctx list skills",
    "  ctx list rules --json",
  ].join("\n"),

  async run(args: readonly string[], ctx: CliContext): Promise<number> {
    const { values, positionals } = parseArgs({
      args: [...args],
      options: {
        json: { type: "boolean", default: false },
      },
      allowPositionals: true,
    });

    const requested = positionals[0];
    const kinds: readonly AssetKind[] =
      requested === undefined ? VALID_ASSET_KINDS : [requested as AssetKind];

    for (const kind of kinds) {
      if (!VALID_ASSET_KINDS.includes(kind)) {
        console.error(
          `Unknown asset kind "${kind}". Valid kinds: ${VALID_ASSET_KINDS.join(", ")}.`,
        );
        return 1;
      }
    }

    const allEntries: AssetEntry[] = [];
    for (const kind of kinds) {
      allEntries.push(...(await collectAssets(ctx.factoryRoot, kind)));
    }

    if (values.json) {
      console.log(JSON.stringify(allEntries, null, 2));
      return 0;
    }

    for (const kind of kinds) {
      const group = allEntries.filter((entry) => entry.kind === kind);
      console.log(`\n${kind} (${group.length}):`);
      for (const item of group) {
        const suffix =
          item.description !== undefined ? ` — ${item.description}` : "";
        console.log(`  • ${item.name} (${item.path})${suffix}`);
      }
    }

    return 0;
  },
};
