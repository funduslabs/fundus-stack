import { spawn } from "node:child_process";
import { existsSync, openSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ServiceProcess } from "../interfaces/ServiceProcess.ts";
import type { ServiceProcessInput } from "../interfaces/ServiceProcessInput.ts";
import { waitUntil } from "../waitUntil.ts";
import { probeLiveness } from "./probeLiveness.ts";
import { stopProcess } from "./stopProcess.ts";

/** How long the service may take to answer `/health/live`, in milliseconds. */
const START_TIMEOUT_MS = 30_000;

/**
 * Starts a service as a real process from its build output (ADR G-0013
 * §3.3), with its logs in a file, source maps and V8 coverage on, and
 * waits until `/health/live` answers `200`. Fails with the log when it
 * exits early or does not become live.
 */
export async function startServiceProcess(input: ServiceProcessInput): Promise<ServiceProcess> {
  if (!existsSync(input.entry))
    throw new Error(`${input.entry} is missing; run pnpm build first (pnpm test does).`);
  const logFile = join(input.runDirectory, `${input.name ?? "service"}.log`);
  const log = openSync(logFile, "a");
  const child = spawn(process.execPath, [input.entry], {
    cwd: input.workingDirectory,
    env: {
      ...process.env,
      ...input.environment,
      PORT: String(input.port),
      NODE_V8_COVERAGE: input.v8CoverageDirectory,
      NODE_OPTIONS: "--enable-source-maps",
    },
    stdio: ["ignore", log, log],
  });
  try {
    await waitUntil(
      async () => {
        const live = await probeLiveness({ child, port: input.port, isTls: input.isTls === true });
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
