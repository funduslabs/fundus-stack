/**
 * @file `Given` steps for customer services, registered through the API.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { registerCustomerServiceThroughApi } from "../../support/registry/registerCustomerServiceThroughApi.ts";

Given(
  "{string} registered the customer service {string} in {string} for the service account {string}",
  async function (
    this: PlatformWorld,
    creator: string,
    slug: string,
    tenant: string,
    serviceAccount: string,
  ) {
    await registerCustomerServiceThroughApi(this, { creator, tenant, slug, serviceAccount });
  },
);
