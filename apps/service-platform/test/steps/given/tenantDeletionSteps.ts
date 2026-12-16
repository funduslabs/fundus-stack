/**
 * @file `Given` steps of the deletion of a tenant: a mark that is older than
 * the scenario, confirmations of services that hold no credential in the test
 * installation, a table the deletion does not cover and what the installation
 * holds of a tenant before.
 */
import { After, Given } from "@cucumber/cucumber";
import { useDatabase } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { holdingsOf } from "../../support/deletion/holdingsOf.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { writeTestRelationships } from "../../support/spiceDb/writeTestRelationships.ts";

Given(
  "the tenant {string} was marked for deletion {int} days ago",
  async function (this: PlatformWorld, alias: string, days: number) {
    const tenantId = requireTenant(this, alias).id;
    const markedAt = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    await useDatabase(
      superuserUrl(this),
      (sql) => sql`update platform.tenancy_tenant set marked_for_deletion_at = ${markedAt}
        where id = ${tenantId} and marked_for_deletion_at is not null`,
    );
  },
);

Given(
  "the services except {string} confirmed the deletion of tenant {string}",
  async function (this: PlatformWorld, service: string, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const confirmed = await useDatabase(
      superuserUrl(this),
      (sql) => sql`update platform.tenancy_deletion_confirmation set confirmed_at = now()
        where tenant_id = ${tenantId} and service <> ${service} returning service`,
    );
    ok(confirmed.length > 0, "No service was waited for.");
  },
);

Given(
  "the product notes shares the notebook {string} of tenant {string} with its own service account",
  async function (this: PlatformWorld, name: string, alias: string) {
    const id = `${name}-${this.scenarioId}`;
    this.values.set(name, id);
    // The second relationship names nothing of the tenant: only the link makes the notebook its own.
    await writeTestRelationships(this.environment.spiceDb, {
      operation: "touch",
      relationships: [
        `notes/notebook:${id}#tenant@tenant:${requireTenant(this, alias).id}`,
        `notes/notebook:${id}#reader@service_account:notes`,
      ],
    });
  },
);

Given(
  "I remember what the installation holds of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const holdings = await holdingsOf(this, alias);
    ok(holdings.relationships.length > 0, "SpiceDB holds nothing of the tenant.");
    ok(Object.keys(holdings.rows).length > 0, "No table holds a row of the tenant.");
    this.values.set(`${alias}.holdings`, JSON.stringify(holdings));
  },
);

Given(
  "a table with a tenant_id that the deletion does not cover holds a row of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    await useDatabase(superuserUrl(this), async (sql) => {
      // Without a grant to the application role: the deletion has to see it all the same.
      await sql`create table platform.test_uncovered (tenant_id uuid not null primary key)`;
      await sql`insert into platform.test_uncovered (tenant_id) values (${tenantId})`;
    });
  },
);

After({ tags: "@uncovered-table" }, async function (this: PlatformWorld) {
  await useDatabase(superuserUrl(this), (sql) => sql`drop table if exists platform.test_uncovered`);
});

Given("the table the deletion does not cover is dropped", async function (this: PlatformWorld) {
  await useDatabase(superuserUrl(this), (sql) => sql`drop table platform.test_uncovered`);
});

Given("the final deletion removed the tenant of the setup section", async function (this: PlatformWorld) {
  // What the final deletion leaves: no tenant, and the record that one was deleted. The setup
  // installation has no operators, so it cannot start the deletion itself.
  await useDatabase(superuserUrl(this), async (sql) => {
    await sql`delete from platform.tenancy_tenant where from_setup`;
    await sql`insert into platform.tenancy_deletion_marker (deleted_at) values (now())`;
  });
});
