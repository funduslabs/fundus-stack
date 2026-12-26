import { type IServiceContainer, startServiceContainer } from "@fundusstack/testing-sdk/environment";
import { join } from "node:path";
import { filesOfConfig } from "./filesOfConfig.ts";
import { imageOf } from "./imageOf.ts";
import { internalDirectoryOf } from "./internalDirectoryOf.ts";
import { networkDomain } from "./networkDomain.ts";
import type { PlatformProcessInput } from "../interfaces/PlatformProcessInput.ts";

/**
 * Starts a container of the run's image of service-platform on the run's
 * network with the test config and the files it names, trusting the run's
 * internal authority, and waits until it is live.
 */
export function startService(input: PlatformProcessInput): Promise<IServiceContainer> {
  const authorityFile = join(internalDirectoryOf(input.runDirectory), "ca.crt");
  return startServiceContainer({
    image: imageOf("platform"),
    network: input.network,
    port: input.port,
    ...(input.extraPorts === undefined ? {} : { extraPorts: input.extraPorts }),
    environment: { FUNDUS_CONFIG: input.configFile, NODE_EXTRA_CA_CERTS: authorityFile },
    files: [...filesOfConfig(input.configFile), authorityFile],
    runDirectory: input.runDirectory,
    livenessPath: "/api/platform/v1/health/live",
    domain: networkDomain(),
    name: input.name ?? "service",
    ...(input.isTls === true ? { isTls: true } : {}),
  });
}
