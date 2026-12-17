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
import { telemetryConfigSchema } from "@fundusstack/server";
import { loadPlatformConfig } from "../config/loadPlatformConfig.ts";
import { outboxConsumers } from "../outboxConsumers.ts";
import { httpOperations } from "../httpOperations.ts";
import { createApplicationContext } from "../services/createApplicationContext.ts";
import { resetOperatorAccess } from "./resetOperatorAccess.ts";
import { resetOwnerAccess } from "./resetOwnerAccess.ts";
import { sendOwnerInvitation } from "./sendOwnerInvitation.ts";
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
  // Without telemetry: the Prometheus port belongs to the service running beside the command.
  const context = createApplicationContext({
    outboxConsumers,
    httpOperations,
    config: { ...loadPlatformConfig(), telemetry: telemetryConfigSchema.parse({}) },
  });
  try {
    process.stdout.write(`${await command(context, process.argv.slice(3))}\n`);
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  } finally {
    await context.realtime.close();
    context.valkey.disconnect();
    await context.database.$client.end({ timeout: 5 });
    await context.telemetry.shutdown();
  }
}
