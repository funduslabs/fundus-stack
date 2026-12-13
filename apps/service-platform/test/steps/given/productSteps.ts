/**
 * @file `Given` steps of the registry: products enabled for an organization,
 * product credentials, the product JWT a product forwards, and failing
 * deliveries to a product.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { createProductCredentialThroughApi } from "../../support/registry/createProductCredentialThroughApi.ts";
import { setProductEnablement } from "../../support/registry/setProductEnablement.ts";
import { productWebhookPathOf } from "../../support/registry/productWebhookPathOf.ts";

Given(
  "the product {string} is enabled for the organization {string}",
  async function (this: PlatformWorld, product: string, tenant: string) {
    await setProductEnablement(this, { tenant, product, enabled: true });
  },
);

Given(
  "the product {string} is not enabled any more for the organization {string}",
  async function (this: PlatformWorld, product: string, tenant: string) {
    await setProductEnablement(this, { tenant, product, enabled: false });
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
