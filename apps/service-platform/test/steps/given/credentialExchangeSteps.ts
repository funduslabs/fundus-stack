/**
 * @file `Given` steps for a gateway of the scenario's own in front of a stub
 * platform, which records what the gateway sends, and for a platform that is
 * not behind a gateway.
 */
import { After, Given } from "@cucumber/cucumber";
import { findFreePort } from "@fundusstack/testing";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { startReplica } from "../../support/service/startReplica.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
import { writeTestConfig } from "../../support/service/writeTestConfig.ts";
import { startStubPlatform } from "../../stubs/startStubPlatform.ts";

Given("a gateway in front of a stub platform", async function (this: PlatformWorld) {
  const { environment } = this;
  const platform = await startStubPlatform();
  this.stubPlatform = platform;
  const gateway = await startGateway({
    name: `stub-${this.scenarioId}-gateway`,
    port: await findFreePort(),
    platformPort: Number(new URL(platform.url).port),
    valkeyUrl: environment.valkey.url,
    telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpCollector.url },
    runDirectory: environment.runDirectory,
    v8CoverageDirectory: environment.v8CoverageDirectory,
  });
  this.replicas.push(gateway);
  await waitForReadiness(gateway.port);
  this.servicePort = gateway.port;
});

Given(
  "the requests of the scenario go to a replica of the service that is not behind a gateway",
  { timeout: 60_000 },
  async function (this: PlatformWorld) {
    const { environment } = this;
    const name = `no-gateway-${this.scenarioId}`;
    const replica = await startReplica(this, {
      name,
      port: await findFreePort(),
      configFile: writeTestConfig({
        ...environment,
        servicePort: environment.service.port,
        ...(this.database === undefined ? {} : { database: this.database }),
        directory: environment.runDirectory,
        fileName: `${name}.yaml`,
        setting: { path: ["platform", "http", "behindGateway"], value: false },
      }),
      runDirectory: environment.runDirectory,
      v8CoverageDirectory: environment.v8CoverageDirectory,
    });
    await waitForReadiness(replica.port);
    this.servicePort = replica.port;
  },
);

After(async function (this: PlatformWorld) {
  await this.stubPlatform?.close();
});
