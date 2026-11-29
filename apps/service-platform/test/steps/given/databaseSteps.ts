/**
 * @file `Given` steps that prepare PostgreSQL: an empty database of the
 * scenario, and outbox messages written the way the service writes them
 * (until an operation that writes relationships is built).
 */
import { randomBytes } from "node:crypto";
import { Given } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { insertOutboxRelationship } from "../../support/database/insertOutboxRelationship.ts";
import { useDatabase } from "../../support/database/useDatabase.ts";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

Given("an empty database", async function (this: PlatformWorld) {
  const database = `scenario_${this.scenarioId}`;
  const { postgres } = this.environment;
  await useDatabase(postgres.url, async (sql) => {
    await sql`create database ${sql(database)}`;
    await sql`grant create on database ${sql(database)} to ${sql(postgres.owner.user)}`;
  });
  this.database = database;
});

Given(
  "the outbox of tenant {string} holds the relationship {string}",
  async function (this: PlatformWorld, alias: string, relationship: string) {
    const id = `obx_${randomBytes(8).toString("hex")}`;
    await insertOutboxRelationship({
      url: applicationUrl(this),
      tenantId: requireTenant(this, alias).id,
      id,
      relationship: interpolate(relationship, this.values),
    });
    this.values.set("outboxMessage", id);
  },
);

Given(
  "the outbox of tenant {string} holds {int} relationships",
  async function (this: PlatformWorld, alias: string, count: number) {
    const tenantId = requireTenant(this, alias).id;
    for (let index = 0; index < count; index += 1) {
      await insertOutboxRelationship({
        url: applicationUrl(this),
        tenantId,
        id: `obx_${randomBytes(8).toString("hex")}`,
        relationship: `team:tem_${this.scenarioId}_${index}#member@user:usr_${this.scenarioId}`,
      });
    }
  },
);
