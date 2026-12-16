import { findFreePort } from "@fundusstack/testing";
import type { InstallationInput } from "../interfaces/InstallationInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { startGateway } from "./startGateway.ts";
import { startReplica } from "./startReplica.ts";
import { waitForReadiness } from "./waitForReadiness.ts";
import { writeTestConfig } from "./writeTestConfig.ts";
import { testWayOut } from "../wayOut/testWayOut.ts";

/** How long the first start of an installation may take: migrations, the schema and every product. */
const READY_TIMEOUT_MS = 90_000;

/** How long the owner invitation of an installation is valid: longer than its start may take. */
const OWNER_INVITATION_DURATION = "5m";

/**
 * Starts a self-hosted installation on the scenario's database: replicas of
 * the platform without operators and with `platform.setup`, and a gateway in
 * front of the last one. The requests of the scenario and of its helpers go
 * to that gateway from now on. An earlier start of the scenario is stopped
 * first, so this is a restart with the new configuration.
 */
export async function startInstallation(world: PlatformWorld, input: InstallationInput): Promise<void> {
  const { environment } = world;
  await Promise.all(world.replicas.splice(0).map((replica) => replica.stop()));
  // A platform without operators removes their relationships from the SpiceDB of the run.
  world.operatorsReconfigured = true;
  const start = world.values.get("installationStarts") ?? "0";
  world.values.set("installationStarts", String(Number(start) + 1));
  const names = Array.from(
    { length: input.replicas },
    (_value, index) => `setup-${world.scenarioId}-${start}-${index + 1}`,
  );
  const wayOutPort = input.hasWayOut === true ? await findFreePort() : undefined;
  const replicas = await Promise.all(
    names.map(async (name) => {
      const configFile = writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        operatorSetup: "no-operators",
        ...(world.database === undefined ? {} : { database: world.database }),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        settings: [
          { path: ["platform", "durations", "invitation"], value: OWNER_INVITATION_DURATION },
          {
            path: ["platform", "setup"],
            value: {
              address: input.address,
              organisation: input.organisation,
              ownerEmail: input.ownerEmail,
            },
          },
          ...(wayOutPort === undefined
            ? []
            : [{ path: ["platform", "wayOut"], value: { url: `http://127.0.0.1:${wayOutPort}` } }]),
          ...(input.smtpPort === undefined
            ? []
            : [{ path: ["platform", "mail", "smtp", "port"], value: input.smtpPort }]),
        ],
      });
      world.installationConfigFile = configFile;
      return startReplica(world, {
        name,
        port: await findFreePort(),
        configFile,
        runDirectory: environment.runDirectory,
        v8CoverageDirectory: environment.v8CoverageDirectory,
      });
    }),
  );
  await Promise.all(replicas.map((replica) => waitForReadiness(replica.port, READY_TIMEOUT_MS)));
  const gateway = await startGateway({
    name: `setup-${world.scenarioId}-${start}-gateway`,
    port: await findFreePort(),
    platformPort: replicas.at(-1)?.port ?? 0,
    ...(wayOutPort === undefined ? {} : { wayOut: testWayOut({ port: wayOutPort, host: "127.0.0.1" }) }),
    valkeyUrl: environment.valkey.url,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpCollector.url },
    runDirectory: environment.runDirectory,
    v8CoverageDirectory: environment.v8CoverageDirectory,
  });
  world.replicas.push(gateway);
  await waitForReadiness(gateway.port);
  world.environment = { ...environment, service: gateway };
  if (wayOutPort !== undefined) world.wayOut = { url: `http://127.0.0.1:${wayOutPort}` };
}
