import { doctorCommand } from "./doctor.command.js";
import { installCommand } from "./install.command.js";
import { listCommand } from "./list.command.js";
import { scaffoldCommand } from "./scaffold.command.js";
import { showCommand } from "./show.command.js";
import { validateCommand } from "./validate.command.js";
import type { CliCommand } from "../types.js";

/** Ordered registry of all CLI subcommands; add one entry here to expose a new command. */
export const COMMANDS: readonly CliCommand[] = [
  validateCommand,
  listCommand,
  showCommand,
  scaffoldCommand,
  installCommand,
  doctorCommand,
];

/** Looks up a registered CLI command by its exact subcommand name. */
export function findCommand(name: string): CliCommand | undefined {
  return COMMANDS.find((cmd) => cmd.name === name);
}
