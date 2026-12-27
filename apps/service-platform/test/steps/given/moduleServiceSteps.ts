/**
 * @file Step of a module that belongs to no product and has a service of its
 * own (`origin` of `platform.modules`), with the stub product as the service.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { startReplicaBehindProxy } from "../../support/service/startReplicaBehindProxy.ts";

Given(
  "the platform has the module {string} with a service of its own and the module {string} without one",
  { timeout: 150_000 },
  async function (this: PlatformWorld, withService: string, withoutService: string) {
    const moduleOf = (slug: string) => ({ slug, name: slug, url: `https://${slug}.test:8080` });
    const origin = `${this.environment.stubProduct.url}/${withService}`;
    const value = [{ ...moduleOf(withService), origin }, moduleOf(withoutService)];
    // Its addresses are those of the shared service, so the tenants of the scenario are found there.
    await startReplicaBehindProxy(this, {
      name: `module-service-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "modules"], value }] },
      readyTimeoutMs: 120_000,
    });
  },
);
