/**
 * @file The server commands of the platform, built to
 * `.output/commands/index.mjs` beside the service and run in its container
 * with its configuration:
 *
 *     node .output/commands/index.mjs <command> [<argument> …]
 *
 * A command changes the database like the service does; the running service
 * carries out what follows from it (events, SpiceDB). Every command that
 * changes something emits an event, which records that it ran;
 * `send-test-mail` changes nothing. A command
 * prints what it did and never a secret.
 */
import { attempt, err, type IResult } from "@fundusstack/platform-sdk/core";
import { type IRequestError } from "@fundusstack/server-sdk/http";
import { useLogger } from "./clients/useLogger.ts";
import { closeClients } from "./services/closeClients.ts";
import resetOperatorAccess from "./commands/reset-operator-access.ts";
import resetOwnerAccess from "./commands/reset-owner-access.ts";
import sendOwnerInvitation from "./commands/send-owner-invitation.ts";
import sendTestMail from "./commands/send-test-mail.ts";
import type { IServerCommand } from "./interfaces/IServerCommand.ts";

/** The commands by name. */
const COMMANDS = {
  "reset-operator-access": resetOperatorAccess,
  "reset-owner-access": resetOwnerAccess,
  "send-owner-invitation": sendOwnerInvitation,
  "send-test-mail": sendTestMail,
} as const;

await runCommandLine(process.argv.slice(2));

/** Runs the command the first argument names with the arguments after it and prints what it did. */
async function runCommandLine(args: readonly string[]): Promise<void> {
  const [name = "", ...rest] = args;
  const command: IServerCommand | undefined = Object.entries(COMMANDS).find(([key]) => key === name)?.[1];
  if (command === undefined) {
    process.stderr.write(`Unknown command "${name}". Commands: ${Object.keys(COMMANDS).join(", ")}\n`);
    process.exitCode = 1;
    return;
  }
  const outcome = await runCommand(command, rest);
  if (outcome.isOk) process.stdout.write(`${outcome.value}\n`);
  else {
    process.stderr.write(`${outcome.error.detail}\n`);
    process.exitCode = 1;
  }
}

/** Runs a command with the service logger, then closes the connections the command opened. */
async function runCommand(
  command: IServerCommand,
  args: readonly string[],
): Promise<IResult<string, IRequestError>> {
  const ran = await attempt(() => command({ logger: useLogger() }, args));
  await closeClients();
  if (ran.isOk) return ran.value;
  return err({
    code: "internal",
    detail: ran.error instanceof Error ? ran.error.message : String(ran.error),
  });
}
