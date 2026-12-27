/** @file Database steps about the logos of tenants: whom their rows are visible to, and a row to delete. */
import { queryAsTenant, useDatabase } from "@fundusstack/testing-sdk/environment";
import { equal } from "node:assert/strict";
import { Given, Then } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { installationUrl } from "../../support/database/installationUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Then(
  "a transaction of tenant {string} sees {int} logo(s) of tenant {string}",
  async function (this: PlatformWorld, reader: string, count: number, owner: string) {
    const ownerId = requireTenant(this, owner).id;
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, reader).id },
      (transaction) => transaction`select 1 from platform.tenancy_logo where tenant_id = ${ownerId}`,
    );
    equal(rows.length, count);
  },
);

Given(
  "the database of that installation holds a logo of tenant {string}",
  async function (this: PlatformWorld, alias: string) {
    const { id } = requireTenant(this, alias);
    await useDatabase(
      installationUrl(this),
      (sql) =>
        sql`insert into platform.tenancy_logo (tenant_id, image, background) values (${id}, 'png'::bytea, 'light')`,
    );
  },
);
