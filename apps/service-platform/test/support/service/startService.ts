import { type ServiceProcess, startServiceProcess } from "@fundusstack/testing";
import { appDirectory } from "../appDirectory.ts";
import { hostDirectory } from "./hostDirectory.ts";
import type { PlatformProcessInput } from "../interfaces/PlatformProcessInput.ts";
import { serviceEntry } from "./serviceEntry.ts";

/**
 * Starts service-platform as a real process from its build output, in its
 * app folder with the test config and the build of app-platform, and
 * waits until it is live.
 */
export function startService(input: PlatformProcessInput): Promise<ServiceProcess> {
  return startServiceProcess({
    entry: serviceEntry,
    workingDirectory: appDirectory,
    port: input.port,
    environment: { FUNDUS_CONFIG: input.configFile, FUNDUS_APP_PLATFORM_DIR: hostDirectory() },
    runDirectory: input.runDirectory,
    v8CoverageDirectory: input.v8CoverageDirectory,
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.isTls === true ? { isTls: true } : {}),
  });
}
