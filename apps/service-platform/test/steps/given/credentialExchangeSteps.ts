/**
 * @file `Given` steps for a gateway of the scenario's own in front of a stub
 * platform, which records what the gateway sends, and for the session ID
 * the gateway exchanges.
 */
import { After, Given } from "@cucumber/cucumber";
import { sessionCookieNames } from "@fundusstack/server";
import { findFreePort } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { startGateway } from "../../support/service/startGateway.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";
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
  "I remember the session of {string} in {string} as {string}",
  function (this: PlatformWorld, alias: string, tenant: string, name: string) {
    const { host } = requireTenant(this, tenant);
    const session = requirePrincipal(this, alias).client.cookies.get(host)?.get(sessionCookieNames.user);
    ok(session !== undefined, `"${alias}" has no session in "${tenant}".`);
    this.values.set(name, session);
  },
);

After(async function (this: PlatformWorld) {
  await this.stubPlatform?.close();
});
