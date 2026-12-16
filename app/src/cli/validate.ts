import { validateContextRepository } from "../loaders/context-loader.js";

async function main(): Promise<void> {
  const strict = process.argv.includes("--strict");
  const summary = await validateContextRepository(process.cwd());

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

  const validDocs = summary.documents.filter((doc) => doc.valid);
  const invalidDocs = summary.documents.filter((doc) => !doc.valid);
  const parseErrors = summary.documents.filter(
    (doc) => doc.parseError !== undefined,
  );

  console.log(
    `\nValidated ${summary.documents.length} Markdown documents (${validDocs.length} passing, ${invalidDocs.length} with findings).`,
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

  if (parseErrors.length > 0 || (strict && invalidDocs.length > 0)) {
    process.exitCode = 1;
  }
}

void main();
