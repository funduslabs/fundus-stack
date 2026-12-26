import { findFreePort, type IServiceContainer } from "@fundusstack/testing-sdk/environment";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { WriteTestConfigInput } from "../interfaces/WriteTestConfigInput.ts";
import { internalTlsOf } from "./internalTlsOf.ts";
import { startGateway } from "./startGateway.ts";
import { startReplica } from "./startReplica.ts";
import { waitForReadiness } from "./waitForReadiness.ts";
import { scenarioStoresOf } from "../installation/scenarioStoresOf.ts";
import { writeTestConfig } from "./writeTestConfig.ts";

/**
 * Starts a replica of the scenario's own with the settings of the shared
 * service and the given ones, over mutual TLS with the run's internal
 * authority, and a gateway in front of it, as an installation runs them:
 * the replica authenticates its callers only by the gateway's JWTs. The
 * requests of the scenario go to that gateway from now on. The gateway comes
 * first in `world.replicas`, so the replica stays the last one, the one
 * whose log the log steps read.
 *
 * @returns The replica.
 */
export async function startReplicaBehindGateway(
  world: PlatformWorld,
  input: {
    readonly name: string;
    /** Further settings of the replica, and the operator setup. */
    readonly config: Pick<WriteTestConfigInput, "settings" | "operatorSetup">;
    /** How long the replica may take to become ready. */
    readonly readyTimeoutMs?: number;
    /**
     * The port of its gateway, which the replica then takes as its own in its addresses (operator
     * address, tenant hosts); without it, the shared service's port, so its tenants are found there.
     */
    readonly gatewayPort?: number;
    /** A port for the replica's Prometheus endpoint, which the host then reaches; none when absent. */
    readonly prometheusPort?: number;
  },
): Promise<IServiceContainer> {
  const { environment } = world;
  const tls = internalTlsOf(environment.runDirectory);
  const port = await findFreePort();
  const replica = await startReplica(world, {
    name: input.name,
    port,
    isTls: true,
    configFile: writeTestConfig({
      ...environment,
      servicePort: input.gatewayPort ?? environment.service.port,
      ...scenarioStoresOf(world),
      ...(input.config.operatorSetup === undefined ? {} : { operatorSetup: input.config.operatorSetup }),
      directory: environment.runDirectory,
      fileName: `${input.name}.yaml`,
      settings: [
        { path: ["platform", "http", "tls"], value: tls.platform },
        ...(input.prometheusPort === undefined
          ? []
          : [
              {
                path: ["platform", "telemetry", "prometheus"],
                value: { port: input.prometheusPort, host: "0.0.0.0" },
              },
            ]),
        ...(input.config.settings ?? []),
      ],
    }),
    ...(input.prometheusPort === undefined ? {} : { extraPorts: [input.prometheusPort] }),
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  await waitForReadiness(port, input.readyTimeoutMs, tls.platform.authorityFile);
  const gateway = await startGateway({
    appPlatformUrl: environment.hostServer.url,
    name: `${input.name}-gateway`,
    port: input.gatewayPort ?? (await findFreePort()),
    platformUrl: `https://${replica.host}:${port}`,
    tls: tls.gateway,
    valkeyUrl: environment.valkey.networkUrl ?? environment.valkey.url,
    trustedNetworks: environment.trustedNetworks,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpEndpoint },
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  world.replicas.unshift(gateway);
  await waitForReadiness(gateway.port);
  world.servicePort = gateway.port;
  return replica;
}
