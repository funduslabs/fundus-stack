/**
 * @file Steps for the rate limits of the proxy: two proxies of the
 * scenario's own in front of the shared platform, with small limits and a
 * Valkey of their own, so that nothing else counts against them, and
 * requests through one of them, from a principal's address or another's.
 */
import { findFreePort, startValkey } from "@fundusstack/testing-sdk/environment";
import { requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { Given, Then, When } from "@cucumber/cucumber";
import { ok } from "node:assert/strict";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { internalTlsOf } from "../../support/service/internalTlsOf.ts";
import { startProxy } from "../../support/service/startProxy.ts";
import { waitForReadiness } from "../../support/service/waitForReadiness.ts";

Given(
  "two proxies limit requests to {int} per tenant, {int} per credential and {int} per client address",
  { timeout: 120_000 },
  async function (this: PlatformWorld, perTenant: number, perCredential: number, perClient: number) {
    const { environment } = this;
    const name = `rate-${this.scenarioId}`;
    const valkey = await startValkey({ network: environment.network, name: `${name}-valkey` });
    this.hostServers.push({
      stop: async () => {
        await valkey.container.stop();
      },
    });
    for (const index of [1, 2]) {
      const proxy = await startProxy({
        name: `${name}-proxy-${index}`,
        port: await findFreePort(),
        platformUrl: `https://${environment.platform.host}:${environment.platform.port}`,
        appPlatformUrl: environment.hostServer.url,
        tls: internalTlsOf(environment.runDirectory).proxy,
        valkeyUrl: valkey.endpoint.networkUrl ?? valkey.endpoint.url,
        rateLimits: { perTenant, perCredential, perClient },
        rateLimitWindow: "1m",
        trustedNetworks: environment.trustedNetworks,
        telemetry: { prometheusPort: await findFreePort(), otlpEndpoint: environment.otlpEndpoint },
        runDirectory: environment.runDirectory,
        network: environment.network,
      });
      this.replicas.push(proxy);
      await waitForReadiness(proxy.port);
      this.proxyPorts.push(proxy.port);
    }
  },
);

When(
  "{string} sends {word} {string} to tenant {string} through proxy {int}",
  async function (
    this: PlatformWorld,
    principal: string,
    method: string,
    path: string,
    tenant: string,
    proxy: number,
  ) {
    this.servicePort = proxyPortOf(this, proxy);
    await sendScenarioRequest(this, { method, path, tenant, principal });
  },
);

When(
  "{string} sends {word} {string} to tenant {string} through proxy {int} from the address of {string}",
  async function (
    this: PlatformWorld,
    principal: string,
    method: string,
    path: string,
    tenant: string,
    proxy: number,
    other: string,
  ) {
    this.servicePort = proxyPortOf(this, proxy);
    const { clientAddress } = requirePrincipal(this, other).client;
    await sendScenarioRequest(this, { method, path, tenant, principal, clientAddress });
  },
);

When(
  "I send {word} {string} to tenant {string} through proxy {int}",
  async function (this: PlatformWorld, method: string, path: string, tenant: string, proxy: number) {
    this.servicePort = proxyPortOf(this, proxy);
    await sendScenarioRequest(this, { method, path, tenant });
  },
);

Then(
  "the response header {string} contains {string}",
  function (this: PlatformWorld, name: string, expected: string) {
    const value = requireLastExchange(this).response.headers[name.toLowerCase()];
    ok(value?.includes(expected), `The ${name} header is ${String(value)}, without ${expected}.`);
  },
);

/** The public port of the scenario's proxy with that number, counted from 1. */
function proxyPortOf(world: PlatformWorld, proxy: number): number {
  const port = world.proxyPorts[proxy - 1];
  ok(port, `The scenario has no proxy ${proxy}.`);
  return port;
}
