#!/usr/bin/env node
import { parseArgs } from "node:util";

import {
  checkRepositoryStaleness,
  DEFAULT_MAX_DRAFT_DAYS,
} from "./lib/staleness.ts";
import { todayIsoDate } from "./lib/utils/fs.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "check-staleness.ts — Detect expired principle reviewAfter dates and stalled CONTEXT.md briefs",
  "",
  "Usage:",
  "  node scripts/check-staleness.ts [--max-draft-days <n>] [--as-of <YYYY-MM-DD>] [--json]",
  "",
  "Options:",
  `  --max-draft-days <n>  Max age in days for draft/grilling CONTEXT.md files (default: ${DEFAULT_MAX_DRAFT_DAYS})`,
  "  --as-of <YYYY-MM-DD>  Reference UTC date for staleness checks (default: today)",
  "  --json                Output machine-readable JSON findings",
  "  -h, --help            Show this help message",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      "max-draft-days": {
        type: "string",
        default: String(DEFAULT_MAX_DRAFT_DAYS),
      },
      "as-of": { type: "string", default: todayIsoDate() },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const maxDraftDays = Number.parseInt(values["max-draft-days"], 10);
  if (
    !Number.isInteger(maxDraftDays) ||
    maxDraftDays < 0 ||
    String(maxDraftDays) !== values["max-draft-days"].trim()
  ) {
    throw new Error(
      `Invalid --max-draft-days "${values["max-draft-days"]}". Must be a non-negative integer.`,
    );
  }

  const report = await checkRepositoryStaleness(
    resolveFactoryRoot(),
    values["as-of"],
    maxDraftDays,
  );

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `Staleness check (as of ${report.asOf}): checked ${report.principlesChecked} principle(s) and ${report.contextsChecked} context brief(s).`,
    );
    if (report.findings.length === 0) {
      console.log("  ✓ No expired principles or stalled contexts found.");
    } else {
      console.error(`\nFound ${report.findings.length} staleness finding(s):`);
      for (const finding of report.findings) {
        console.error(
          `  ✗ [${finding.kind}] ${finding.filePath}: ${finding.message}`,
        );
      }
    }
  }

  process.exitCode = report.findings.length > 0 ? 1 : 0;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
