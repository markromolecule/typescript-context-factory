#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { listFlatMarkdownFiles } from "./lib/loaders/document-discovery.ts";
import { parseMarkdownFrontmatter } from "./lib/parsers/frontmatter.ts";
import { todayIsoDate, toPosixRelative, walkFiles } from "./lib/utils/fs.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";
import { FACTORY_LAYOUT } from "./lib/config/layout.ts";
import { getStringField } from "./lib/utils/records.ts";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;
const DEFAULT_MAX_DRAFT_DAYS = 14;

interface StalenessFinding {
  readonly kind: "principle-review" | "stale-context" | "parse-error";
  readonly filePath: string;
  readonly message: string;
}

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

function parseIsoUtcMs(isoDate: string): number | undefined {
  if (!ISO_DATE_PATTERN.test(isoDate)) {
    return undefined;
  }
  const parsed = Date.parse(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(parsed)) {
    return undefined;
  }
  // Ensure calendar overflow (e.g. 2026-02-31) is rejected.
  const roundTrip = new Date(parsed).toISOString().slice(0, 10);
  return roundTrip === isoDate ? parsed : undefined;
}

function readDateField(data: unknown, key: string): string | undefined {
  const asString = getStringField(data, key);
  if (asString !== undefined) {
    return asString;
  }
  if (typeof data !== "object" || data === null) {
    return undefined;
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  if (entry !== undefined && entry[1] instanceof Date) {
    return entry[1].toISOString().slice(0, 10);
  }
  return undefined;
}

async function checkPrincipleReviews(
  rootDir: string,
  asOfDate: string,
  asOfMs: number,
  findings: StalenessFinding[],
): Promise<number> {
  const principleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.principles),
  );

  for (const fullPath of principleFiles) {
    const filePath = toPosixRelative(rootDir, fullPath);
    try {
      const raw = await readFile(fullPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      if (!parsed.hasFrontmatter) {
        continue;
      }
      const reviewAfter = readDateField(parsed.data, "reviewAfter");
      if (reviewAfter === undefined) {
        continue;
      }
      const reviewMs = parseIsoUtcMs(reviewAfter);
      if (reviewMs === undefined) {
        findings.push({
          kind: "parse-error",
          filePath,
          message: `Invalid reviewAfter date "${reviewAfter}".`,
        });
        continue;
      }
      if (reviewMs < asOfMs) {
        const overdueDays = Math.floor((asOfMs - reviewMs) / MS_PER_DAY);
        findings.push({
          kind: "principle-review",
          filePath,
          message: `Principle reviewAfter (${reviewAfter}) is overdue by ${overdueDays} day(s) as of ${asOfDate}.`,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      findings.push({ kind: "parse-error", filePath, message });
    }
  }

  return principleFiles.length;
}

async function checkStaleContexts(
  rootDir: string,
  asOfDate: string,
  asOfMs: number,
  maxDraftDays: number,
  findings: StalenessFinding[],
): Promise<number> {
  const contextFiles = await walkFiles(
    path.resolve(rootDir, FACTORY_LAYOUT.roots.docs, "context"),
    (name) => name === "CONTEXT.md",
  );

  for (const fullPath of contextFiles) {
    const filePath = toPosixRelative(rootDir, fullPath);
    try {
      const raw = await readFile(fullPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      if (!parsed.hasFrontmatter) {
        continue;
      }
      const status = getStringField(parsed.data, "status");
      if (status !== "draft" && status !== "grilling") {
        continue;
      }
      const createdDate = readDateField(parsed.data, "date");
      if (createdDate === undefined) {
        continue;
      }
      const createdMs = parseIsoUtcMs(createdDate);
      if (createdMs === undefined) {
        findings.push({
          kind: "parse-error",
          filePath,
          message: `Invalid CONTEXT.md date "${createdDate}".`,
        });
        continue;
      }
      const ageDays = Math.floor((asOfMs - createdMs) / MS_PER_DAY);
      if (ageDays > maxDraftDays) {
        findings.push({
          kind: "stale-context",
          filePath,
          message: `Context has been in "${status}" since ${createdDate} (${ageDays} day(s) > ${maxDraftDays}-day limit as of ${asOfDate}).`,
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      findings.push({ kind: "parse-error", filePath, message });
    }
  }

  return contextFiles.length;
}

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

  const asOfDate = values["as-of"];
  const asOfMs = parseIsoUtcMs(asOfDate);
  if (asOfMs === undefined) {
    throw new Error(
      `Invalid --as-of date "${asOfDate}". Expected YYYY-MM-DD format.`,
    );
  }

  const factoryRoot = resolveFactoryRoot();
  const findings: StalenessFinding[] = [];

  const principlesChecked = await checkPrincipleReviews(
    factoryRoot,
    asOfDate,
    asOfMs,
    findings,
  );
  const contextsChecked = await checkStaleContexts(
    factoryRoot,
    asOfDate,
    asOfMs,
    maxDraftDays,
    findings,
  );

  if (values.json) {
    console.log(
      JSON.stringify(
        {
          asOf: asOfDate,
          maxDraftDays,
          principlesChecked,
          contextsChecked,
          findings,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(
      `Staleness check (as of ${asOfDate}): checked ${principlesChecked} principle(s) and ${contextsChecked} context brief(s).`,
    );
    if (findings.length === 0) {
      console.log("  ✓ No expired principles or stalled contexts found.");
    } else {
      console.error(`\nFound ${findings.length} staleness finding(s):`);
      for (const finding of findings) {
        console.error(
          `  ✗ [${finding.kind}] ${finding.filePath}: ${finding.message}`,
        );
      }
    }
  }

  process.exitCode = findings.length > 0 ? 1 : 0;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
