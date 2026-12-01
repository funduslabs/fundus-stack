/**
 * @file `Given` steps of the registry: licenses an organization acquired,
 * product credentials, the product JWT a product forwards, and failing
 * deliveries to a product.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { acquireThroughApi } from "../../support/registry/acquireThroughApi.ts";
import { createProductCredentialThroughApi } from "../../support/registry/createProductCredentialThroughApi.ts";
import { productWebhookPathOf } from "../../support/registry/productWebhookPathOf.ts";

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

Given(
  "the product {string} fails the next platform event delivery",
  function (this: PlatformWorld, product: string) {
    this.environment.stubProduct.failNext(productWebhookPathOf(product), 1);
  },
);

Given(
  "the product {string} fails the next {int} platform event deliveries",
  function (this: PlatformWorld, product: string, count: number) {
    this.environment.stubProduct.failNext(productWebhookPathOf(product), count);
  },
);
