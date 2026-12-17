#!/usr/bin/env node
import { parseArgs } from "node:util";

import { validateContextRepository } from "./lib/loaders/context-loader.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "validate.ts — Validate schemas, frontmatter, skills, agents, evals, and cross-references",
  "",
  "Usage:",
  "  node scripts/validate.ts [--strict] [--json]",
  "",
  "Options:",
  "  --strict   Exit with code 1 if any document has schema or integrity findings",
  "  --json     Output machine-readable JSON validation summary",
  "  -h, --help Show this help message",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const factoryRoot = resolveFactoryRoot();
  const summary = await validateContextRepository(factoryRoot);

  const validDocs = summary.documents.filter((doc) => doc.valid);
  const invalidDocs = summary.documents.filter((doc) => !doc.valid);
  const parseErrors = summary.documents.filter(
    (doc) => doc.parseError !== undefined,
  );

  if (values.json) {
    console.log(
      JSON.stringify(
        {
          schemasLoaded: summary.schemasLoaded,
          schemaErrors: summary.schemaErrors,
          totals: {
            documents: summary.documents.length,
            passing: validDocs.length,
            withFindings: invalidDocs.length,
            parseErrors: parseErrors.length,
          },
          documents: summary.documents,
        },
        null,
        2,
      ),
    );
  } else {
    console.log(`Loaded ${summary.schemasLoaded.length} JSON schemas:`);
    for (const schema of summary.schemasLoaded) {
      console.log(`  ✓ ${schema}`);
    }

    if (summary.schemaErrors.length > 0) {
      console.error("\nSchema compilation errors:");
      for (const err of summary.schemaErrors) {
        console.error(`  ✗ ${err.filePath}: ${err.message}`);
      }
      process.exitCode = 1;
      return;
    }

    console.log(
      `\nValidated ${summary.documents.length} context documents (${validDocs.length} passing, ${invalidDocs.length} with findings).`,
    );

    if (invalidDocs.length > 0) {
      console.log("\nSchema findings:");
      for (const doc of invalidDocs) {
        console.log(`  • ${doc.filePath} [${doc.schemaPath}]`);
        if (doc.parseError !== undefined) {
          console.log(`      parse error: ${doc.parseError}`);
        }
        for (const finding of doc.findings) {
          console.log(`      ${finding.instancePath}: ${finding.message}`);
        }
      }
    }
  }

  const hasFailures =
    summary.schemaErrors.length > 0 ||
    parseErrors.length > 0 ||
    (values.strict && invalidDocs.length > 0);
  process.exitCode = hasFailures ? 1 : 0;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
