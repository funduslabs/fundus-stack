/**
 * @file Steps of the public addresses of single services
 * (`platform.serviceAddresses`): a platform of the scenario's own names one,
 * behind a gateway of its own, with the stub product as the service.
 */
import { Given } from "@cucumber/cucumber";
import { findFreePort, interpolate } from "@fundusstack/testing";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

Given(
  "the service {string} has the address {string}, and the demos of the installation are below {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, slug: string, host: string, domain: string) {
    // Its addresses have a port of their own, which is `{servicePort}` from now on, so operators reach it too.
    const gatewayPort = await findFreePort();
    this.values.set("servicePort", String(gatewayPort));
    const demoDomain = interpolate(domain, this.values);
    this.values.set("demoDomain", demoDomain);
    const address = {
      host: interpolate(host, this.values),
      slug,
      url: `${this.environment.stubProduct.url}/api/${slug}`,
    };
    await startReplicaBehindGateway(this, {
      name: `service-address-${this.scenarioId}`,
      config: {
        settings: [
          { path: ["platform", "demos", "baseDomain"], value: demoDomain },
          { path: ["platform", "serviceAddresses"], value: [address] },
        ],
      },
      readyTimeoutMs: 120_000,
      gatewayPort,
    });
  },
);
