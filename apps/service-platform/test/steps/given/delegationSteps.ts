/**
 * @file `Given` steps of delegations: a user lets a service act for them,
 * and the service signs the assertion of a jwt-bearer grant.
 */
import { Given } from "@cucumber/cucumber";
import { delegateThroughApi } from "../../support/identity/delegateThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { signGrantAssertion } from "../../support/oauth/signGrantAssertion.ts";

Given(
  "{string} delegates to the service {string} for {string} in {string}",
  async function (this: PlatformWorld, user: string, service: string, receivers: string, tenant: string) {
    await delegateThroughApi(this, { user, service, receivers: receivers.split(","), tenant });
  },
);

Given(
  "I remember a jwt-bearer assertion of the service {string} for {string} in {string} as {string}",
  async function (this: PlatformWorld, service: string, user: string, tenant: string, name: string) {
    this.values.set(name, await signGrantAssertion(this, { service, user, tenant }));
  },
);

Given(
  "I remember a jwt-bearer assertion of the service {string} for {string} in {string} with the {word} {string} as {string}",
  async function (
    this: PlatformWorld,
    service: string,
    user: string,
    tenant: string,
    claim: string,
    value: string,
    name: string,
  ) {
    const override = { name: claim, value };
    this.values.set(name, await signGrantAssertion(this, { service, user, tenant, override }));
  },
);
