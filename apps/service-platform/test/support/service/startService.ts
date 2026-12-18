import { type ServiceProcess, startServiceProcess } from "@fundusstack/testing";
import { appDirectory } from "../appDirectory.ts";
import { join } from "node:path";
import { internalDirectoryOf } from "./internalDirectoryOf.ts";
import type { PlatformProcessInput } from "../interfaces/PlatformProcessInput.ts";
import { serviceEntry } from "./serviceEntry.ts";

/**
 * Starts service-platform as a real process from its build output, in its
 * app folder with the test config, trusting
 * the run's internal authority, and waits until it is live.
 */
export function startService(input: PlatformProcessInput): Promise<ServiceProcess> {
  return startServiceProcess({
    entry: serviceEntry,
    workingDirectory: appDirectory,
    port: input.port,
    environment: {
      FUNDUS_CONFIG: input.configFile,
      NODE_EXTRA_CA_CERTS: join(internalDirectoryOf(input.runDirectory), "ca.crt"),
    },
    runDirectory: input.runDirectory,
    livenessPath: "/api/platform/v1/health/live",
    v8CoverageDirectory: input.v8CoverageDirectory,
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.isTls === true ? { isTls: true } : {}),
  });
}
