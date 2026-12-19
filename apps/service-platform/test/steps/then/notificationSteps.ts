import { strictEqual } from "node:assert";
import { Then, When } from "@cucumber/cucumber";
import { interpolate, readJsonPointer, useDatabase, waitUntil } from "@fundusstack/testing";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** How many notifications of the user are stored. */
async function notificationsOf(world: PlatformWorld, idText: string): Promise<number> {
  const id = interpolate(idText, world.values);
  const [row] = await useDatabase(
    superuserUrl(world),
    (sql) =>
      sql<{ count: number }[]>`select count(*)::int as count from platform.notifications_notification
        where user_id = ${id}`,
  );
  return row?.count ?? 0;
}

When(
  "the notifications of the user {string} were created {int} days ago",
  async function (this: PlatformWorld, idText: string, days: number) {
    const id = interpolate(idText, this.values);
    const createdAt = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    await useDatabase(superuserUrl(this), async (sql) => {
      await sql`update platform.notifications_notification set created_at = ${createdAt} where user_id = ${id}`;
    });
  },
);

Then(
  "{string} has {int} notification(s) in {string}",
  async function (this: PlatformWorld, alias: string, count: number, tenant: string) {
    const document = await callAsClient({
      environment: this.environment,
      client: requirePrincipal(this, alias).client,
      method: "GET",
      host: requireTenant(this, tenant).host,
      path: "/api/platform/v1/auth/notifications?page[size]=200",
      expectedStatus: 200,
    });
    const notifications = readJsonPointer(document, "/data");
    strictEqual(Array.isArray(notifications) ? notifications.length : undefined, count);
  },
);

Then(
  "the database holds {int} notification(s) of the user {string}",
  async function (this: PlatformWorld, count: number, idText: string) {
    strictEqual(await notificationsOf(this, idText), count);
  },
);

Then(
  "the database soon holds no notification of the user {string}",
  async function (this: PlatformWorld, idText: string) {
    await waitUntil(async () => ((await notificationsOf(this, idText)) === 0 ? true : undefined), {
      timeoutMs: 4_000,
      description: `the notifications of ${idText} to be deleted`,
    });
  },
);
