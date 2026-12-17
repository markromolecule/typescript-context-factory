import { parseArgs } from "node:util";

import { validateContextRepository } from "../../loaders/context-loader.js";
import type { CliCommand, CliContext } from "../types.js";

/**
 * CLI command (`ctx validate`) that compiles all JSON Schemas and validates
 * repository context documents, skills, evals, and cross-references.
 */
export const validateCommand: CliCommand = {
  name: "validate",
  summary: "Validate schemas, frontmatter, skills, evals, and cross-references",
  usage: "validate [--strict]",
  details: [
    "Options:",
    "  --strict   Exit with code 1 if any document has schema or integrity findings",
  ].join("\n"),

  async run(args: readonly string[], ctx: CliContext): Promise<number> {
    const { values } = parseArgs({
      args: [...args],
      options: {
        strict: { type: "boolean", default: false },
      },
      allowPositionals: false,
    });

    const summary = await validateContextRepository(ctx.factoryRoot);

    console.log(`Loaded ${summary.schemasLoaded.length} JSON schemas:`);
    for (const schema of summary.schemasLoaded) {
      console.log(`  ✓ ${schema}`);
    }

    if (summary.schemaErrors.length > 0) {
      console.error("\nSchema compilation errors:");
      for (const err of summary.schemaErrors) {
        console.error(`  ✗ ${err.filePath}: ${err.message}`);
      }
      return 1;
    }

    const validDocs = summary.documents.filter((doc) => doc.valid);
    const invalidDocs = summary.documents.filter((doc) => !doc.valid);
    const parseErrors = summary.documents.filter(
      (doc) => doc.parseError !== undefined,
    );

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

    return parseErrors.length > 0 || (values.strict && invalidDocs.length > 0)
      ? 1
      : 0;
  },
};
