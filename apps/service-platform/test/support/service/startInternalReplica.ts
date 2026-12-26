import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { sendTlsRequest } from "../http/sendTlsRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { WriteTestConfigInput } from "../interfaces/WriteTestConfigInput.ts";
import { startReplica } from "./startReplica.ts";
import { writeTestConfig } from "./writeTestConfig.ts";

/**
 * Starts a platform of the scenario's own on the data stores of the run that
 * also answers at an internal address (`platform.internalAddress`) over
 * mutual TLS with the certificates of the run, with these further settings, and waits until it is ready. A
 * scenario that starts a second one sends its calls to the newest.
 */
export async function startInternalReplica(
  world: PlatformWorld,
  settings: NonNullable<WriteTestConfigInput["settings"]> = [],
): Promise<void> {
  const { environment } = world;
  const name = `internal-${world.scenarioId}-${world.replicas.length}`;
  const { certificates } = environment;
  const port = await findFreePort();
  await startReplica(world, {
    name,
    port,
    isTls: true,
    configFile: writeTestConfig({
      ...environment,
      servicePort: environment.service.port,
      directory: environment.runDirectory,
      fileName: `${name}.yaml`,
      settings: [
        {
          path: ["platform", "http", "tls"],
          value: { ...certificates.platform, authorityFile: certificates.authorityFile },
        },
        { path: ["platform", "internalAddress"], value: `localhost:${port}` },
        // The tenants of the test run are served over plain HTTP.
        { path: ["platform", "publicScheme"], value: "http" },
        ...settings,
      ],
    }),
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  await waitUntil(
    async () => {
      const answer = await sendTlsRequest({
        port,
        path: "/api/platform/v1/health/ready",
        authorityFile: certificates.authorityFile,
      }).catch(() => undefined);
      return answer?.response.status === 200 ? true : undefined;
    },
    { timeoutMs: 60_000, description: "the platform with its internal address to become ready" },
  );
  world.internalTls = { certificates, platformPort: port };
}
