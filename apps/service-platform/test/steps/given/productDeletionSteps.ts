/**
 * @file `Given` steps of the deletion of a disabled product's data: a time
 * that is older than the scenario, a confirmation without a request and a
 * wait that is older than the operators' last reminder.
 */
import { Given } from "@cucumber/cucumber";
import { useDatabase } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import type { TransactionSql } from "postgres";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

const HOUR_MS = 60 * 60 * 1000;

/**
 * Waits for the round of the reminders that runs now, if any, by taking its
 * lock (`tryLockDeletionReminders`) until the transaction ends. A round
 * mails every operator before it records the reminder, so without the lock
 * a round that started earlier records it after this transaction reset it.
 */
async function waitForReminderRound(transaction: TransactionSql): Promise<void> {
  await transaction`select pg_advisory_xact_lock(hashtextextended('deletion_reminders', 0))`;
}

/** The time that many hours before now. */
function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * HOUR_MS).toISOString();
}

Given(
  "the product {string} of tenant {string} was disabled {int} days ago",
  async function (this: PlatformWorld, product: string, alias: string, days: number) {
    const tenantId = requireTenant(this, alias).id;
    const changed = await useDatabase(superuserUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await waitForReminderRound(transaction);
        // No reminder yet: an earlier scenario's reminder may have listed it.
        return transaction`update platform.registry_product_deletion
          set disabled_at = ${hoursAgo(days * 24)}, reminded_at = null
          where tenant_id = ${tenantId} and product = ${product} returning product`;
      }),
    );
    ok(changed.length === 1, "No data of the product waits to be deleted.");
  },
);

Given(
  "the product {string} of tenant {string} was told to delete its data {int} hours ago",
  async function (this: PlatformWorld, product: string, alias: string, hours: number) {
    const tenantId = requireTenant(this, alias).id;
    const changed = await useDatabase(
      superuserUrl(this),
      (sql) => sql`update platform.registry_product_deletion set purge_due_at = ${hoursAgo(hours)}
        where tenant_id = ${tenantId} and product = ${product} and purge_due_at is not null returning product`,
    );
    ok(changed.length === 1, "The final deletion of the product's data has not started.");
  },
);

Given(
  "the product {string} confirmed the deletion of its data of tenant {string}",
  async function (this: PlatformWorld, product: string, alias: string) {
    const tenantId = requireTenant(this, alias).id;
    const changed = await useDatabase(
      superuserUrl(this),
      (sql) => sql`update platform.registry_product_deletion set confirmed_at = now()
        where tenant_id = ${tenantId} and product = ${product} and purge_due_at is not null returning product`,
    );
    ok(changed.length === 1, "The final deletion of the product's data has not started.");
  },
);

Given(
  "the tenant {string} was marked for deletion {int} days ago and nobody was reminded",
  async function (this: PlatformWorld, alias: string, days: number) {
    const tenantId = requireTenant(this, alias).id;
    await useDatabase(superuserUrl(this), (sql) =>
      sql.begin(async (transaction) => {
        await waitForReminderRound(transaction);
        await transaction`update platform.tenancy_tenant
          set marked_for_deletion_at = ${hoursAgo(days * 24)}, deletion_reminded_at = null
          where id = ${tenantId} and marked_for_deletion_at is not null`;
      }),
    );
  },
);
