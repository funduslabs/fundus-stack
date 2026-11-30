/**
 * @file `Given` steps of the registry: licenses an organization acquired,
 * product credentials, and the product JWT a product forwards.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { acquireThroughApi } from "../../support/registry/acquireThroughApi.ts";
import { createProductCredentialThroughApi } from "../../support/registry/createProductCredentialThroughApi.ts";

Given(
  "{string} acquired {string} in {string}",
  async function (this: PlatformWorld, principal: string, product: string, tenant: string) {
    await acquireThroughApi(this, { principal, product, tenant });
  },
);

Given(
  "{string} acquired {string} on the plan {string} in {string}",
  async function (this: PlatformWorld, principal: string, product: string, plan: string, tenant: string) {
    await acquireThroughApi(this, { principal, product, plan, tenant });
  },
);

Given(
  "the product {string} holds a credential for {string}",
  async function (this: PlatformWorld, product: string, tenant: string) {
    await createProductCredentialThroughApi(this, { product, tenant });
  },
);
