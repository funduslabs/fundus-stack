/**
 * @file `Then` steps of the deletion of a tenant: whether it is gone, and
 * what the installation holds of a tenant compared with before.
 */
import { Then, When } from "@cucumber/cucumber";
import { waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { holdingsOf } from "../../support/deletion/holdingsOf.ts";
import type { TenantHoldings } from "../../support/deletion/interfaces/TenantHoldings.ts";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import { harnessOperatorClient } from "../../support/identity/harnessOperatorClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** What `I remember what the installation holds of tenant {string}` stored. */
function rememberedOf(world: PlatformWorld, alias: string): TenantHoldings {
  const stored = world.values.get(`${alias}.holdings`);
  ok(stored !== undefined, `Nothing was remembered of tenant ${alias}.`);
  return JSON.parse(stored) as TenantHoldings;
}

/** The status of `GET /tenants/{id}` (`getTenant`) as the harness operator reads it: `404` once the tenant is deleted. */
async function tenantStatusOf(world: PlatformWorld, alias: string): Promise<number> {
  const exchange = await sendClientRequest({
    port: world.environment.service.port,
    client: await harnessOperatorClient(world.environment),
    request: {
      method: "GET",
      host: testBaseHost,
      path: `/api/platform/v1/tenants/${requireTenant(world, alias).id}`,
      headers: {},
    },
  });
  return exchange.response.status;
}

When("the tenant {string} is deleted", async function (this: PlatformWorld, alias: string) {
  await waitUntil(async () => ((await tenantStatusOf(this, alias)) === 404 ? true : undefined), {
    timeoutMs: 15_000,
    intervalMs: 500,
    description: `tenant ${alias} to be deleted`,
  });
});

Then("the tenant {string} is not deleted", async function (this: PlatformWorld, alias: string) {
  equal(await tenantStatusOf(this, alias), 200);
});

Then(
  "the installation holds of tenant {string} what it held",
  async function (this: PlatformWorld, alias: string) {
    const before = rememberedOf(this, alias);
    deepStrictEqual(await holdingsOf(this, alias, before.objects), before);
  },
);

Then("SpiceDB holds of tenant {string} what it held", async function (this: PlatformWorld, alias: string) {
  const before = rememberedOf(this, alias);
  const now = await holdingsOf(this, alias, before.objects);
  deepStrictEqual(now.relationships, before.relationships);
});

Then(
  "the installation holds nothing of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const before = rememberedOf(this, alias);
    const now = await holdingsOf(this, alias, before.objects);
    deepStrictEqual({ rows: now.rows, relationships: now.relationships }, { rows: {}, relationships: [] });
  },
);
