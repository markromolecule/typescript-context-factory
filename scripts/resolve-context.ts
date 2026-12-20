#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { parseArgs } from "node:util";

import {
  formatResolvedContextCompact,
  resolveContextForFiles,
} from "./lib/routing/context-resolver.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "resolve-context.ts — Deterministically resolve minimal rules, principles, and specialists for touched files or target layers",
  "",
  "Usage:",
  "  node scripts/resolve-context.ts [--files <csv>] [--layers <csv>] [--diff <base>] [--no-always] [--all-principles] [--json]",
  "",
  "Options:",
  "  --files <csv>     Comma-separated repo-relative file paths",
  "  --layers <csv>    Comma-separated TS domains (api, common, database, hooks, ui) or rule layers (controllers, services, data, components, state)",
  "  --diff <base>     Collect changed file paths via git diff --name-only <base>...HEAD (plus working tree)",
  "  --no-always       Exclude alwaysApply: true universal rules (layer/glob matches only)",
  "  --all-principles  Include principles from alwaysApply baseline rules in addition to direct domain rules",
  "  --json            Output machine-readable JSON instead of compact plain text",
  "  -h, --help      Show this help message",
  "",
  "Examples:",
  "  node scripts/resolve-context.ts --layers ui,api,database",
  "  node scripts/resolve-context.ts --files apps/api/src/modules/orders/order.service.ts,packages/db/prisma/schema.prisma",
  "  node scripts/resolve-context.ts --diff main",
].join("\n");

function collectDiffFiles(cwd: string, baseRef: string): string[] {
  const files = new Set<string>();
  const committed = execFileSync(
    "git",
    ["diff", "--name-only", `${baseRef}...HEAD`],
    { cwd, encoding: "utf8" },
  );
  for (const line of committed.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      files.add(trimmed);
    }
  }

  const workingTree = execFileSync("git", ["diff", "--name-only", "HEAD"], {
    cwd,
    encoding: "utf8",
  });
  for (const line of workingTree.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length > 0) {
      files.add(trimmed);
    }
  }

  return [...files].sort();
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      files: { type: "string" },
      layers: { type: "string" },
      diff: { type: "string" },
      "no-always": { type: "boolean", default: false },
      "all-principles": { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const cwd = process.cwd();
  const factoryRoot = resolveFactoryRoot();
  const inputFiles = new Set<string>();
  const inputLayers = new Set<string>();

  if (values.files !== undefined) {
    for (const token of values.files.split(",")) {
      const trimmed = token.trim();
      if (trimmed.length > 0) {
        inputFiles.add(trimmed);
      }
    }
  }

  if (values.layers !== undefined) {
    for (const token of values.layers.split(",")) {
      const trimmed = token.trim();
      if (trimmed.length > 0) {
        inputLayers.add(trimmed);
      }
    }
  }

  if (values.diff !== undefined && values.diff.trim().length > 0) {
    for (const file of collectDiffFiles(cwd, values.diff.trim())) {
      inputFiles.add(file);
    }
  }

  const resolved = await resolveContextForFiles({
    factoryRoot,
    cwd,
    files: [...inputFiles],
    layers: [...inputLayers],
    includeAlways: !values["no-always"],
    allPrinciples: values["all-principles"],
  });

  if (values.json) {
    console.log(JSON.stringify(resolved, null, 2));
  } else {
    console.log(formatResolvedContextCompact(resolved));
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
