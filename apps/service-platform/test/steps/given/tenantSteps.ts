/**
 * @file `Given` steps for tenants. Each scenario gets fresh tenants with a
 * unique slug and host, so scenarios never share data.
 */
import { Given } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

Given("a tenant {string}", function (this: PlatformWorld, alias: string) {
  const slug = `${alias.toLowerCase()}-${this.scenarioId}`;
  this.tenants.set(alias, { alias, slug, host: `${slug}.${testBaseHost}` });
});
