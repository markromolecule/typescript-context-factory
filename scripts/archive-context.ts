#!/usr/bin/env node
import { parseArgs } from "node:util";

import {
  archiveContextBrief,
  type ArchiveStatus,
} from "./lib/sync/context-archive.ts";

const HELP_TEXT = [
  "archive-context.ts — Mark a shipped/archived CONTEXT.md and move its CONTEXT-MAP.md row to ARCHIVE.md",
  "",
  "Usage:",
  "  node scripts/archive-context.ts --context <path> [--status shipped|archived] [--dry-run]",
  "",
  "Options:",
  "  --context <path>             Path to docs/context/<feature>-<date>/CONTEXT.md (required)",
  "  --status <shipped|archived>  Terminal status to set (default: shipped)",
  "  --dry-run                    Preview changes without modifying disk",
  "  -h, --help                   Show this help message",
].join("\n");

function parseStatus(value: string): ArchiveStatus {
  if (value === "shipped" || value === "archived") {
    return value;
  }
  throw new Error(
    `Invalid --status "${value}". Expected "shipped" or "archived".`,
  );
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      context: { type: "string" },
      status: { type: "string", default: "shipped" },
      "dry-run": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  if (values.context === undefined || values.context.trim().length === 0) {
    throw new Error("--context <path> is required.");
  }

  const result = await archiveContextBrief({
    cwd: process.cwd(),
    contextPath: values.context,
    status: parseStatus(values.status),
    dryRun: values["dry-run"],
  });

  const prefix = values["dry-run"] ? "[dry-run] " : "";
  console.log(
    `${prefix}Archived ${result.contextRelPath} as "${result.status}" (context=${result.contextUpdated}, map=${result.mapUpdated}, archive=${result.archiveUpdated}).`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
