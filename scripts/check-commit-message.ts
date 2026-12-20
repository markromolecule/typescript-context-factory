import { readFile } from "node:fs/promises";

import { isConventionalCommitSubject } from "./lib/gates/workflow-gates.ts";

const messagePath = process.argv[2];
if (messagePath === undefined) {
  process.stderr.write(
    "Usage: node scripts/check-commit-message.ts <message-file>\n",
  );
  process.exitCode = 2;
} else {
  const message = await readFile(messagePath, "utf8");
  const subject = message.split(/\r?\n/, 1)[0]?.trim() ?? "";
  if (!isConventionalCommitSubject(subject)) {
    process.stderr.write(
      `Invalid commit subject: "${subject}". Use an allowed Conventional Commit subject (max 72 characters).\n`,
    );
    process.exitCode = 1;
  }
}
