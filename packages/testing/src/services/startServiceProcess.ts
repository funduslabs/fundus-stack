import { spawn } from "node:child_process";
import { existsSync, openSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { IServiceProcess } from "../interfaces/IServiceProcess.ts";
import type { IStartServiceProcessArgs } from "../interfaces/IStartServiceProcessArgs.ts";
import { waitUntil } from "./waitUntil.ts";
import { probeLiveness } from "./probeLiveness.ts";
import { stopProcess } from "./stopProcess.ts";
import { inheritedEnvironment } from "../config/inheritedEnvironment.ts";

/** How long the service may take to answer its liveness check, in milliseconds. */
const START_TIMEOUT_MS = 30_000;

/**
 * A module the service imports first that ends it once the process that
 * started it is gone. A test run that is killed cannot stop its services,
 * and they would keep dialling the ports of the run, which `findFreePort`
 * hands to the next run.
 */
function exitWithParent(): string {
  return `data:text/javascript,${encodeURIComponent(
    "const parent = process.ppid; setInterval(() => { if (process.ppid !== parent) process.exit(1); }, 1000).unref();",
  )}`;
}

/**
 * Starts a service as a real process from its build output, with its logs
 * in a file, source maps and V8 coverage on, and waits until its liveness
 * path (`livenessPath`, `/health/live` when absent) answers `200`. Fails
 * with the log when it exits early or does not become live. The process
 * ends by itself when the caller's process is gone.
 *
 * @param input - The entry file, working folder, port, environment, run folder for the log, name, TLS and liveness path.
 * @returns The running service with its port, log file and `stop`.
 */
export async function startServiceProcess(input: IStartServiceProcessArgs): Promise<IServiceProcess> {
  if (!existsSync(input.entry))
    throw new Error(`${input.entry} is missing; run pnpm build first (pnpm test does).`);
  const logFile = join(input.runDirectory, `${input.name ?? "service"}.log`);
  const log = openSync(logFile, "a");
  const child = spawn(process.execPath, [input.entry], {
    cwd: input.workingDirectory,
    env: {
      ...inheritedEnvironment(),
      ...input.environment,
      PORT: String(input.port),
      NODE_V8_COVERAGE: input.v8CoverageDirectory,
      NODE_OPTIONS: `--enable-source-maps --import=${exitWithParent()}`,
    },
    stdio: ["ignore", log, log],
  });
  try {
    await waitUntil(
      async () => {
        const live = await probeLiveness({
          child,
          port: input.port,
          path: input.livenessPath ?? "/health/live",
          isTls: input.isTls === true,
        });
        if (!live.isOk) throw new Error(live.error.detail);
        return live.value;
      },
      { timeoutMs: START_TIMEOUT_MS, description: "the service to become live" },
    );
  } catch (error) {
    child.kill("SIGKILL");
    throw new Error(
      `${error instanceof Error ? error.message : String(error)}\nService log:\n${readFileSync(logFile, "utf8")}`,
      { cause: error },
    );
  }
  return { port: input.port, logFile, stop: () => stopProcess(child) };
}
