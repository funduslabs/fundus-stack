import { createWriteStream, readFileSync } from "node:fs";
import { once } from "node:events";
import { join } from "node:path";
import type { Readable } from "node:stream";
import { GenericContainer, Wait } from "testcontainers";
import type { IServiceContainer } from "../interfaces/IServiceContainer.ts";
import type { IStartServiceContainerArgs } from "../interfaces/IStartServiceContainerArgs.ts";
import { containerFilesOf } from "./containerFilesOf.ts";
import { networkAliasOf } from "./networkAliasOf.ts";
import { recordExitCode } from "./recordExitCode.ts";

/** How long the service may take to answer its liveness check, in milliseconds. */
const START_TIMEOUT_MS = 30_000;

/** How long a stopped service may take to end after `SIGTERM`, in milliseconds. */
const STOP_TIMEOUT_MS = 10_000;

/** How long the log of an exited container may take to reach its file, in milliseconds. */
const LOG_FLUSH_MS = 2000;

/**
 * Starts a service from its image (policy 06 § 6.3 (1)) on the run's
 * network under its name, with its logs in a file, the given files copied
 * in, and its port and further ports published on the same port of the
 * host, and waits until its liveness path answers `200`. Fails with the
 * exit code and the log when it exits early or does not become live.
 *
 * @param args - The image, network, name, domain, environment, files, ports, liveness path and run folder for the log.
 * @returns The running service with its host, port, log file, container and `stop`.
 */
export async function startServiceContainer(args: IStartServiceContainerArgs): Promise<IServiceContainer> {
  const name = args.name ?? "service";
  const label = networkAliasOf(name);
  const host = args.domain === undefined ? label : `${label}.${args.domain}`;
  const logFile = join(args.runDirectory, `${name}.log`);
  const log = createWriteStream(logFile, { flags: "a" });
  let logStream: Readable | undefined;
  let exitCode: number | undefined;
  try {
    const container = await serviceContainerOf(args, {
      host,
      onLogStream: (stream) => {
        logStream = stream;
        stream.pipe(log);
      },
      onExit: (code) => {
        exitCode = code;
      },
    }).start();
    return {
      port: args.port,
      host,
      logFile,
      container,
      stop: async () => {
        await container.stop({ timeout: STOP_TIMEOUT_MS });
        log.end();
      },
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    const exit = exitCode === undefined ? reason : `${name} exited with code ${exitCode}: ${reason}`;
    throw new Error(`${exit}\nService log:\n${await flushedLog(logStream, logFile)}`, { cause: error });
  }
}

/**
 * The container of the service, not yet started: on the run's network under
 * its host, with its ports, environment and files, its log handed to
 * `onLogStream`, waiting for its liveness path, its exit code handed to
 * `onExit` when it exits early.
 */
function serviceContainerOf(
  args: IStartServiceContainerArgs,
  run: {
    readonly host: string;
    readonly onLogStream: (stream: Readable) => void;
    readonly onExit: (code: number | undefined) => void;
  },
): GenericContainer {
  const liveness = Wait.forHttp(args.livenessPath ?? "/health/live", args.port, {
    abortOnContainerExit: true,
  }).forStatusCode(200);
  return new GenericContainer(args.image)
    .withNetwork(args.network)
    .withNetworkAliases(run.host)
    .withExposedPorts(
      ...[args.port, ...(args.extraPorts ?? [])].map((port) => ({ container: port, host: port })),
    )
    .withEnvironment({ ...args.environment, PORT: String(args.port) })
    .withCopyFilesToContainer(containerFilesOf(args.files))
    .withLogConsumer(run.onLogStream)
    .withWaitStrategy(
      recordExitCode(args.isTls === true ? liveness.usingTls().allowInsecure() : liveness, run.onExit),
    )
    .withStartupTimeout(START_TIMEOUT_MS);
}

/** The log file once the container's log stream has ended, or after a short wait. */
async function flushedLog(stream: Readable | undefined, logFile: string): Promise<string> {
  if (stream !== undefined && !stream.readableEnded) {
    await Promise.race([once(stream, "end"), new Promise((resolve) => setTimeout(resolve, LOG_FLUSH_MS))]);
  }
  return readFileSync(logFile, "utf8");
}
