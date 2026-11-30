/**
 * @file `Given` steps that prepare PostgreSQL: an empty database of the
 * scenario, and many outbox messages at once, written the way the
 * service writes them, for the replica scenario.
 */
import { randomBytes } from "node:crypto";
import { Given } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { insertOutboxRelationship } from "../../support/database/insertOutboxRelationship.ts";
import { useDatabase } from "../../support/database/useDatabase.ts";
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
