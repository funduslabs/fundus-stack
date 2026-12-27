/**
 * @file Steps of the public addresses of single services
 * (`platform.serviceAddresses`): a platform of the scenario's own names one,
 * with the stub product as the service.
 */
import { Given } from "@cucumber/cucumber";
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { demoServiceSettings } from "../../support/demos/demoServiceSettings.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { WriteTestConfigInput } from "../../support/interfaces/WriteTestConfigInput.ts";
import { startInternalReplica } from "../../support/service/startInternalReplica.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

/** The setting that gives the stub product, as the service of the slug, an address. */
function addressSetting(world: PlatformWorld, input: { readonly slug: string; readonly host: string }) {
  const { slug } = input;
  const url = `${world.environment.stubProduct.url}/api/${slug}`;
  const host = interpolate(input.host, world.values);
  return { path: ["platform", "serviceAddresses"], value: [{ host, slug, url }] };
}

/**
 * Starts a platform with the address and the domain of the demos, behind a
 * gateway of its own whose port is `{servicePort}` from now on, so operators
 * reach it too. The settings stand in the file in the order given.
 */
async function startWithAddress(
  world: PlatformWorld,
  input: {
    readonly slug: string;
    readonly host: string;
    readonly domain: string;
    readonly isAddressFirst: boolean;
  },
): Promise<void> {
  const gatewayPort = await findFreePort();
  world.values.set("servicePort", String(gatewayPort));
  const demoDomain = interpolate(input.domain, world.values);
  world.values.set("demoDomain", demoDomain);
  const settings: NonNullable<WriteTestConfigInput["settings"]> = [
    { path: ["platform", "demos", "baseDomain"], value: demoDomain },
    addressSetting(world, input),
  ];
  await startReplicaBehindGateway(world, {
    name: `service-address-${world.scenarioId}`,
    config: { settings: input.isAddressFirst ? settings.toReversed() : settings },
    readyTimeoutMs: 120_000,
    gatewayPort,
  });
}

Given(
  "the service {string} has the address {string}, and the demos of the installation are below {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, slug: string, host: string, domain: string) {
    await startWithAddress(this, { slug, host, domain, isAddressFirst: false });
  },
);

Given(
  "the demos of the installation are below {string}, and the configuration names before them that the service {string} has the address {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, domain: string, slug: string, host: string) {
    await startWithAddress(this, { slug, host, domain, isAddressFirst: true });
  },
);

Given(
  "the platform has a service for demos below the domain {string}, where the service {string} has the address {string}",
  { timeout: 90_000 },
  async function (this: PlatformWorld, domain: string, slug: string, host: string) {
    await startInternalReplica(this, [
      ...demoServiceSettings(),
      { path: ["platform", "demos", "baseDomain"], value: interpolate(domain, this.values) },
      addressSetting(this, { slug, host }),
    ]);
  },
);
