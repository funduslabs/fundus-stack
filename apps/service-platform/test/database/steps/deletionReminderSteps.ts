/**
 * @file Steps of the reminders of deletions with several replicas: the lock
 * that another replica holds, and what the platform recorded.
 */
import { postgresUrl, useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepEqual, ok } from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** Ends the transaction of a scenario that holds the lock, and waits for it. */
const releases = new WeakMap<PlatformWorld, () => Promise<void>>();

/** The superuser's connection URL of the scenario's fresh installation. */
function installationUrl(world: PlatformWorld): string {
  ok(world.installation !== undefined, "The scenario needs Given a fresh installation.");
  const { postgres } = world.installation;
  return postgresUrl({ endpoint: postgres, role: postgres.superuser });
}

/** Whether operators were reminded of the product's data in the first tenant and of the other two tenants. */
async function remindersOf(
  world: PlatformWorld,
  product: string,
  aliases: readonly string[],
): Promise<boolean[]> {
  const [owner = "", ...marked] = aliases.map((alias) => requireTenant(world, alias).id);
  return useDatabase(installationUrl(world), async (sql) => {
    const products = await sql`select reminded_at from platform.registry_product_deletion
      where tenant_id = ${owner} and product = ${product}`;
    const tenants = await sql`select deletion_reminded_at as reminded_at from platform.tenancy_tenant
      where id in ${sql(marked)}`;
    return [...products, ...tenants].map((row) => row["reminded_at"] !== null);
  });
}

Given("another replica holds the lock of the reminders", async function (this: PlatformWorld) {
  let end = (): void => {};
  const mayEnd = new Promise<void>((resolve) => {
    end = resolve;
  });
  await new Promise<void>((resolve, reject) => {
    const held = useDatabase(installationUrl(this), (holder) =>
      holder.begin(async (transaction) => {
        await transaction`select pg_advisory_xact_lock(hashtextextended('deletion_reminders', 0))`;
        resolve();
        await mayEnd;
      }),
    ).then(() => undefined);
    held.catch(reject);
    releases.set(this, async () => {
      end();
      await held;
    });
  });
});

When("the other replica gives the lock of the reminders back", async function (this: PlatformWorld) {
  const release = releases.get(this);
  ok(release !== undefined, "No other replica holds the lock.");
  await release();
});

Then(
  "no reminder is recorded for the product {string} of {string}, nor for {string} and {string}",
  async function (this: PlatformWorld, product: string, owner: string, first: string, second: string) {
    deepEqual(await remindersOf(this, product, [owner, first, second]), [false, false, false]);
  },
);

Then(
  "a reminder is recorded for the product {string} of {string}, and for {string} and {string}",
  async function (this: PlatformWorld, product: string, owner: string, first: string, second: string) {
    deepEqual(await remindersOf(this, product, [owner, first, second]), [true, true, true]);
  },
);

// Before the installation stops: the transaction would keep its PostgreSQL busy.
After(async function (this: PlatformWorld) {
  await releases.get(this)?.();
});
