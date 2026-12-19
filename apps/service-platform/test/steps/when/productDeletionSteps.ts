/**
 * @file `When` steps of the deletion of a disabled product's data: an
 * operator disables or enables a product, starts the final deletion, and the
 * wait for the platform's part of it.
 */
import { When } from "@cucumber/cucumber";
import { waitUntil } from "@fundusstack/testing";
import { changeProductThroughApi } from "../../support/deletion/changeProductThroughApi.ts";
import { hasProductDeletion } from "../../support/deletion/hasProductDeletion.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

When(
  "{string} disables the product {string} of tenant {string}",
  async function (this: PlatformWorld, operator: string, product: string, tenant: string) {
    await changeProductThroughApi(this, { operator, tenant, product, attributes: { isEnabled: false } });
  },
);

When(
  "{string} enables the product {string} of tenant {string}",
  async function (this: PlatformWorld, operator: string, product: string, tenant: string) {
    await changeProductThroughApi(this, { operator, tenant, product, attributes: { isEnabled: true } });
  },
);

When(
  "{string} sets the data of the product {string} of tenant {string} to {string}",
  async function (
    this: PlatformWorld,
    operator: string,
    product: string,
    tenant: string,
    dataStatus: string,
  ) {
    await changeProductThroughApi(this, { operator, tenant, product, attributes: { dataStatus } });
  },
);

When(
  "the data of the product {string} of tenant {string} is deleted",
  async function (this: PlatformWorld, product: string, tenant: string) {
    await waitUntil(async () => ((await hasProductDeletion(this, { product, tenant })) ? undefined : true), {
      timeoutMs: 15_000,
      description: `the data of ${product} of ${tenant} to be deleted`,
    });
  },
);
