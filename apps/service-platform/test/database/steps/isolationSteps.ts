/**
 * @file Database tests (policy 06 § 6.6) of the platform's data isolation,
 * beyond the contract feature `dataIsolation`: the owner role owns every
 * table, the migration records are out of the application role's reach, and
 * a transaction sees and writes only the outbox messages of its tenant.
 */
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { queryAsTenant, useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepStrictEqual, equal, rejects } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Then(
  "the owner role owns every table of the schema {string}",
  async function (this: PlatformWorld, schema: string) {
    const owners = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { owner: string }[]
        >`select distinct tableowner as owner from pg_tables where schemaname = ${schema}`,
    );
    deepStrictEqual(
      owners.map((row) => row.owner),
      [this.environment.postgres.owner.user],
    );
  },
);

Then("the application role cannot read the migration records", async function (this: PlatformWorld) {
  await rejects(
    useDatabase(applicationUrl(this), (sql) => sql`select * from platform.__drizzle_migrations`),
    /permission denied/u,
  );
});

Then(
  "a transaction of tenant {string} sees {int} outbox message(s) of tenant {string}",
  async function (this: PlatformWorld, reader: string, count: number, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    const [row] = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, reader).id },
      (transaction) =>
        transaction<
          { count: number }[]
        >`select count(*)::int as count from platform.outbox_message where tenant_id = ${ownerId}`,
    );
    equal(row?.count, count);
  },
);

Then(
  "the application role sees no outbox message outside a tenant transaction",
  async function (this: PlatformWorld) {
    const [row] = await useDatabase(
      applicationUrl(this),
      (sql) => sql<{ count: number }[]>`select count(*)::int as count from platform.outbox_message`,
    );
    equal(row?.count, 0);
  },
);

Then(
  "a transaction of tenant {string} cannot write an outbox message of tenant {string}",
  async function (this: PlatformWorld, writer: string, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    await rejects(
      queryAsTenant(
        { url: applicationUrl(this), tenantId: requireTenant(this, writer).id },
        (transaction) =>
          transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${ownerId}, ${createUuidV7()}, '{}')`,
      ),
      /row-level security/u,
    );
  },
);
