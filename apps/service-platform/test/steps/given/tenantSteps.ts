/**
 * @file `Given` steps for tenants. Each scenario gets fresh tenants with a
 * unique slug and host, so scenarios never share data.
 */
import { randomBytes } from "node:crypto";
import { Given } from "@cucumber/cucumber";
import { insertTenant } from "../../support/insertTenant.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

Given("a tenant {string}", async function (this: PlatformWorld, alias: string) {
  const slug = `${alias.toLowerCase()}-${this.scenarioId}`;
  const tenant = {
    id: `ten_${randomBytes(8).toString("hex")}`,
    alias,
    slug,
    host: `${slug}.${testBaseHost}`,
  };
  await insertTenant(this.environment.postgres.url, tenant);
  this.tenants.set(alias, tenant);
});
