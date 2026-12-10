/**
 * @file `Given` steps of the registry: licenses an operator gave an organization,
 * product credentials, the product JWT a product forwards, and failing
 * deliveries to a product.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { createProductCredentialThroughApi } from "../../support/registry/createProductCredentialThroughApi.ts";
import { giveLicenseThroughApi } from "../../support/registry/giveLicenseThroughApi.ts";
import { productWebhookPathOf } from "../../support/registry/productWebhookPathOf.ts";

Given(
  "the organization {string} has a license for {string}",
  async function (this: PlatformWorld, tenant: string, product: string) {
    await giveLicenseThroughApi(this, { tenant, product });
  },
);

Given(
  "the organization {string} has a trial license for {string}",
  async function (this: PlatformWorld, tenant: string, product: string) {
    const trialEndsAt = new Date(Date.now() + 14 * 86_400_000).toISOString();
    await giveLicenseThroughApi(this, { tenant, product, trialEndsAt });
  },
);

Given(
  "the organization {string} has a license for {string} on the plan {string}",
  async function (this: PlatformWorld, tenant: string, product: string, plan: string) {
    await giveLicenseThroughApi(this, { tenant, product, plan });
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
