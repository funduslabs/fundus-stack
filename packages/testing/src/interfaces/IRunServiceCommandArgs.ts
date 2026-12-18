import type { StartedNetwork } from "testcontainers";

/**
 * What `runServiceCommand` needs to run a command in a container of a
 * service's image.
 */
export interface IRunServiceCommandArgs {
  /** The image of the service. */
  readonly image: string;
  /** The network of the test run. */
  readonly network: StartedNetwork;
  /** The command and its arguments, e.g. `["node", ".output/commands/index.mjs", "reset-owner-access"]`. */
  readonly command: readonly string[];
  /** Environment variables of the command, e.g. `FUNDUS_CONFIG`. */
  readonly environment: Readonly<Record<string, string>>;
  /** Files and folders of the host copied to the same path in the container. */
  readonly files: readonly string[];
}
