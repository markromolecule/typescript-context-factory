import { validateCommand } from "./commands/validate.command.js";
import { resolveFactoryRoot } from "./types.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  process.exitCode = await validateCommand.run(args, {
    factoryRoot: resolveFactoryRoot(),
    cwd: process.cwd(),
    version: "0.1.0",
  });
}

void main();
