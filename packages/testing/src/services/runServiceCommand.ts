import { GenericContainer, Wait } from "testcontainers";
import type { IRunServiceCommandArgs } from "../interfaces/IRunServiceCommandArgs.ts";
import type { IServiceCommandResult } from "../interfaces/IServiceCommandResult.ts";
import { containerFilesOf } from "./containerFilesOf.ts";

/** How long the container waits for its command, in seconds; it is stopped as soon as the command ends. */
const IDLE_SECONDS = "600";

/**
 * Runs a command in a new container of a service's image on the run's
 * network, as an operator runs a server command next to an installation,
 * and removes the container afterwards.
 *
 * @param args - The image, network, environment, files and command to run.
 * @returns The command's exit code and what it wrote to stdout and stderr.
 */
export async function runServiceCommand(args: IRunServiceCommandArgs): Promise<IServiceCommandResult> {
  const container = await new GenericContainer(args.image)
    .withNetwork(args.network)
    .withEnvironment({ ...args.environment })
    .withCopyFilesToContainer(containerFilesOf(args.files))
    .withCommand(["sleep", IDLE_SECONDS])
    // Running is all it needs: the health check of a service's image would wait for a server that never starts.
    .withWaitStrategy(Wait.forSuccessfulCommand("true"))
    .start();
  try {
    const result = await container.exec([...args.command]);
    return { exitCode: result.exitCode, stdout: result.stdout, stderr: result.stderr };
  } finally {
    await container.stop({ timeout: 0 });
  }
}
