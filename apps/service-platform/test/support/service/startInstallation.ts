import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { ok } from "node:assert/strict";
import type { InstallationInput } from "../interfaces/InstallationInput.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import { hostOf } from "./hostOf.ts";
import { internalTlsOf } from "./internalTlsOf.ts";
import { startGateway } from "./startGateway.ts";
import { startReplica } from "./startReplica.ts";
import { testProducts } from "./testProducts.ts";
import { waitForReadiness } from "./waitForReadiness.ts";
import { scenarioStoresOf } from "../installation/scenarioStoresOf.ts";
import { writeTestConfig } from "./writeTestConfig.ts";
import { testWayOut } from "../wayOut/testWayOut.ts";
import { STAND_IN_MAIL_SERVICE_SECRET } from "../mail/STAND_IN_MAIL_SERVICE_SECRET.ts";
import { standInMailServicePathOf } from "../mail/standInMailServicePathOf.ts";

/** How long the first start of an installation may take: migrations, the schema and every product. */
const READY_TIMEOUT_MS = 90_000;

/** How long the owner invitation of an installation is valid: longer than its start may take. */
const OWNER_INVITATION_DURATION = "5m";

/**
 * Starts a self-hosted installation on the scenario's fresh installation: replicas of
 * the platform without operators and with `platform.setup`, and a gateway in
 * front of the last one, over mutual TLS with the run's internal authority. The requests of the scenario and of its helpers go
 * to that gateway from now on. An earlier start of the scenario is stopped
 * first, so this is a restart with the new configuration, unless it is a
 * rollout.
 */
export async function startInstallation(world: PlatformWorld, input: InstallationInput): Promise<void> {
  const { environment } = world;
  ok(
    world.installation !== undefined,
    "A self-hosted installation starts on a fresh installation: add Given a fresh installation.",
  );
  if (input.isRollout !== true) await Promise.all(world.replicas.splice(0).map((replica) => replica.stop()));
  const start = world.values.get("installationStarts") ?? "0";
  world.values.set("installationStarts", String(Number(start) + 1));
  const names = Array.from(
    { length: input.replicas },
    (_value, index) => `setup-${world.scenarioId}-${start}-${index + 1}`,
  );
  if (input.mailServiceStatus !== undefined) {
    await environment.webhookReceiver.respondWith(
      standInMailServicePathOf(world.scenarioId),
      input.mailServiceStatus,
    );
  }
  const wayOutPort = await findFreePort();
  const gatewayName = `setup-${world.scenarioId}-${start}-gateway`;
  const tls = internalTlsOf(environment.runDirectory);
  const replicas = await Promise.all(
    names.map(async (name) => {
      const configFile = writeTestConfig({
        ...environment,
        wayOutUrl: `https://${hostOf(gatewayName)}:${wayOutPort}`,
        servicePort: environment.service.port,
        operatorSetup: "no-operators",
        ...scenarioStoresOf(world),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        settings: [
          { path: ["platform", "durations", "invitation"], value: OWNER_INVITATION_DURATION },
          { path: ["platform", "http", "tls"], value: tls.platform },
          {
            path: ["platform", "setup"],
            value: {
              address: input.address,
              organisation: input.organisation,
              ownerEmail: input.ownerEmail,
            },
          },
          ...mailServiceSettingsOf(world, input),
          ...(input.withoutProduct === undefined
            ? []
            : [
                {
                  path: ["platform", "products"],
                  value: testProducts(environment.stubProduct.url).filter(
                    (product) => product["slug"] !== input.withoutProduct,
                  ),
                },
              ]),
        ],
      });
      world.installationConfigFile = configFile;
      return startReplica(world, {
        name,
        port: await findFreePort(),
        configFile,
        runDirectory: environment.runDirectory,
        network: environment.network,
        isTls: true,
      });
    }),
  );
  await Promise.all(
    replicas.map((replica) => waitForReadiness(replica.port, READY_TIMEOUT_MS, tls.platform.authorityFile)),
  );
  const platform = replicas.at(-1);
  ok(platform, "An installation needs a replica.");
  const gateway = await startGateway({
    appPlatformUrl: environment.hostServer.url,
    name: gatewayName,
    port: await findFreePort(),
    platformUrl: `https://${platform.host}:${platform.port}`,
    tls: tls.gateway,
    // All addresses: its certificate is for `localhost`, whichever address that is.
    wayOut: testWayOut({ port: wayOutPort }),
    valkeyUrl: environment.valkey.networkUrl ?? environment.valkey.url,
    trustedNetworks: environment.trustedNetworks,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpEndpoint },
    runDirectory: environment.runDirectory,
    network: environment.network,
  });
  world.replicas.push(gateway);
  await waitForReadiness(gateway.port);
  world.environment = { ...environment, service: gateway };
  world.wayOut = { url: `https://localhost:${wayOutPort}` };
}

/**
 * The settings that hand the mails of the installation to the scenario's
 * stand-in mail service, retried every second at the latest, when the
 * scenario asks for one; else none, and the mails go to the stand-in of the run.
 */
function mailServiceSettingsOf(
  world: PlatformWorld,
  input: InstallationInput,
): { readonly path: readonly string[]; readonly value: unknown }[] {
  if (input.mailServiceStatus === undefined) return [];
  const { webhookReceiver } = world.environment;
  return [
    {
      path: ["platform", "mail", "service"],
      value: {
        url: `${webhookReceiver.internalUrl}${standInMailServicePathOf(world.scenarioId)}`,
        secret: STAND_IN_MAIL_SERVICE_SECRET,
      },
    },
    { path: ["platform", "durations", "mailRetryLimit"], value: "1s" },
  ];
}
