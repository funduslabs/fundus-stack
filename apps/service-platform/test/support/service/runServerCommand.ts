import { runServiceCommand } from "@fundusstack/testing-sdk/environment";
import type { StartedNetwork } from "testcontainers";
import type { CommandResult } from "../interfaces/CommandResult.ts";
import { filesOfConfig } from "./filesOfConfig.ts";
import { imageOf } from "./imageOf.ts";

/** The server commands' entry in the image. */
const COMMANDS_ENTRY = ".output/commands/index.mjs";

/**
 * Runs a server command of the platform as an operator runs it: in a
 * container of the platform's image on the run's network, with its
 * arguments and the configuration of the installation.
 */
export function runServerCommand(input: {
  readonly command: string;
  readonly args: readonly string[];
  readonly configFile: string;
  readonly network: StartedNetwork;
}): Promise<CommandResult> {
  return runServiceCommand({
    image: imageOf("platform"),
    network: input.network,
    command: ["node", "--enable-source-maps", COMMANDS_ENTRY, input.command, ...input.args],
    environment: { FUNDUS_CONFIG: input.configFile },
    files: filesOfConfig(input.configFile),
  });
}
