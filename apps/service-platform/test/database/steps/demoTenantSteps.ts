/**
 * @file Database test (policy 06 § 6.6) of the demo mark: what a migrated
 * tenant has, and that the table itself refuses to change it.
 */
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepEqual, rejects } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Then("tenant {string} is no demo and has no end date", async function (this: PlatformWorld, alias: string) {
  const { id } = requireTenant(this, alias);
  const rows = await useDatabase(
    superuserUrl(this),
    (sql) => sql`select is_demo, expires_at from platform.tenancy_tenant where id = ${id}`,
  );
  deepEqual([...rows], [{ is_demo: false, expires_at: null }]);
});

Then(
  "the database refuses to make tenant {string} a demo with an end date",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    await rejects(
      useDatabase(
        superuserUrl(this),
        (sql) =>
          sql`update platform.tenancy_tenant set is_demo = true, expires_at = now() + interval '14 days' where id = ${id}`,
      ),
      { constraint_name: "tenancy_tenant_demo_mark" },
    );
  },
);

Then(
  "the database refuses to give tenant {string} an end date",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    await rejects(
      useDatabase(
        superuserUrl(this),
        (sql) =>
          sql`update platform.tenancy_tenant set expires_at = now() + interval '14 days' where id = ${id}`,
      ),
      { constraint_name: "tenancy_tenant_demo_expiry" },
    );
  },
);
