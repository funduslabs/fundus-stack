/**
 * @file The server commands of the platform, built to
 * `.output/commands/index.mjs` beside the service and run in its container
 * with its configuration:
 *
 *     node .output/commands/index.mjs <command> [<argument> …]
 *
 * A command changes the database like the service does; the running service
 * carries out what follows from it (events, SpiceDB). Every command that
 * changes something emits an event, which records that it ran. A command
 * prints what it did and never a secret.
 */
import { attempt, err, type IResult } from "@fundusstack/core";
import { type RequestError } from "@fundusstack/server";
import { useLogger } from "./clients/useLogger.ts";
import { closeClients } from "./services/closeClients.ts";
import resetOperatorAccess from "./commands/reset-operator-access.ts";
import resetOwnerAccess from "./commands/reset-owner-access.ts";
import sendOwnerInvitation from "./commands/send-owner-invitation.ts";
import type { ServerCommand } from "./interfaces/ServerCommand.ts";

/** The commands by name. */
const commands = new Map<string, ServerCommand>([
  ["reset-operator-access", resetOperatorAccess],
  ["reset-owner-access", resetOwnerAccess],
  ["send-owner-invitation", sendOwnerInvitation],
]);

const name = process.argv[2] ?? "";
const command = commands.get(name);
if (command === undefined) {
  process.stderr.write(`Unknown command "${name}". Commands: ${[...commands.keys()].join(", ")}\n`);
  process.exitCode = 1;
} else {
  const outcome = await runCommand(command);
  if (outcome.isOk) process.stdout.write(`${outcome.value}\n`);
  else {
    process.stderr.write(`${outcome.error.detail}\n`);
    process.exitCode = 1;
  }
}

/** Runs a command with the service logger, then closes the connections the command opened. */
async function runCommand(command: ServerCommand): Promise<IResult<string, RequestError>> {
  const ran = await attempt(() => command({ logger: useLogger() }, process.argv.slice(3)));
  await closeClients();
  if (ran.isOk) return ran.value;
  return err({
    code: "internal",
    detail: ran.error instanceof Error ? ran.error.message : String(ran.error),
  });
}
