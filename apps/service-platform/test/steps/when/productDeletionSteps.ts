/**
 * @file `When` steps of the deletion of a disabled product's data: an
 * operator disables or enables a product and starts the final deletion.
 */
import { When } from "@cucumber/cucumber";
import { changeProductThroughApi } from "../../support/deletion/changeProductThroughApi.ts";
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
