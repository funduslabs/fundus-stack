/**
 * @file `Given` steps that prepare PostgreSQL: an empty database of the
 * scenario, many outbox messages at once, written the way the
 * service writes them, for the replica scenario, and a busy replica that
 * claims every outbox message the moment it is committed.
 */
import { createUuidV7 } from "@fundusstack/core";
import { useDatabase, waitUntil } from "@fundusstack/testing";
import { Given } from "@cucumber/cucumber";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { claimOutboxAtCommit } from "../../support/database/claimOutboxAtCommit.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { insertOutboxRelationship } from "../../support/database/insertOutboxRelationship.ts";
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

// The tenant is created through the shared service, which serves the run's database; a service that
// migrated the scenario's database has no tenant until the row of this one is written there.
Given(
  "the tenant {string} is a tenant of the database too",
  async function (this: PlatformWorld, alias: string) {
    const tenant = requireTenant(this, alias);
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`insert into platform.tenancy_tenant (id, slug, host, name) values (${tenant.id}, ${tenant.slug}, ${tenant.host}, ${alias})`,
    );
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
        id: createUuidV7(),
        relationship: `team:tem_${this.scenarioId}_${index}#member@user:usr_${this.scenarioId}`,
      });
    }
  },
);

/** How long the outbox may take to work off the messages of a new tenant. */
const TENANT_OUTBOX_TIMEOUT_MS = 10_000;

// The outbox finishes the setup of a new tenant (`completeSetupOfCreatedTenant`), so the step waits until it
// handled the tenant's messages; otherwise that handler, late on a busy run, would make the tenant active again.
Given("the setup of the tenant {string} did not finish", async function (this: PlatformWorld, alias: string) {
  const tenantId = requireTenant(this, alias).id;
  await waitUntil(
    async () => {
      const [row] = await useDatabase(
        superuserUrl(this),
        (sql) =>
          sql<
            { pending: number }[]
          >`select count(*) as pending from platform.outbox_message where tenant_id = ${tenantId} and status = 'pending'`,
      );
      return Number(row?.pending) === 0 ? true : undefined;
    },
    {
      timeoutMs: TENANT_OUTBOX_TIMEOUT_MS,
      description: `the outbox to work off the messages of tenant ${alias}`,
    },
  );
  await useDatabase(
    superuserUrl(this),
    (sql) => sql`update platform.tenancy_tenant set status = 'setting_up' where id = ${tenantId}`,
  );
});

Given(
  "the outbox of tenant {string} gets the event that created it again",
  async function (this: PlatformWorld, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const event = {
      id: createUuidV7(),
      type: "platform.tenant.created",
      tenantId,
      occurredAt: new Date().toISOString(),
      actor: { type: "system" },
      data: { tenantId },
    };
    await useDatabase(applicationUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
        await transaction`insert into platform.outbox_message (tenant_id, id, payload) values (${tenantId}, ${createUuidV7()}, ${transaction.json({ kind: "event", target: "consumers", event })})`;
      }),
    );
  },
);

Given(
  "another replica claims every outbox message the moment it is committed and stays busy",
  async function (this: PlatformWorld) {
    this.outboxClaimedAtCommit = true;
    await claimOutboxAtCommit(this, "on");
  },
);
