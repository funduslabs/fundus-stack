/**
 * @file `Then` steps of the deletion of a tenant: whether it is gone, and
 * what the installation holds of a tenant compared with before.
 */
import { Then, When } from "@cucumber/cucumber";
import { useDatabase, waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { holdingsOf } from "../../support/deletion/holdingsOf.ts";
import type { TenantHoldings } from "../../support/deletion/interfaces/TenantHoldings.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** What `I remember what the installation holds of tenant {string}` stored. */
function rememberedOf(world: PlatformWorld, alias: string): TenantHoldings {
  const stored = world.values.get(`${alias}.holdings`);
  ok(stored !== undefined, `Nothing was remembered of tenant ${alias}.`);
  return JSON.parse(stored) as TenantHoldings;
}

/** How many rows of the table of tenants the tenant still has. */
async function tenantRowsOf(world: PlatformWorld, alias: string): Promise<number> {
  const tenantId = requireTenant(world, alias).id;
  const rows = await useDatabase(
    superuserUrl(world),
    (sql) => sql`select 1 from platform.tenancy_tenant where id = ${tenantId}`,
  );
  return rows.length;
}

When("the tenant {string} is deleted", async function (this: PlatformWorld, alias: string) {
  await waitUntil(async () => ((await tenantRowsOf(this, alias)) === 0 ? true : undefined), {
    timeoutMs: 15_000,
    description: `tenant ${alias} to be deleted`,
  });
});

Then("the tenant {string} is not deleted", async function (this: PlatformWorld, alias: string) {
  equal(await tenantRowsOf(this, alias), 1);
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
