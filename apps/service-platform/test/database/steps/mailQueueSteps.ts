/**
 * @file Database tests (policy 06 § 6.6) of the mail queue (`mail_message`):
 * how many mails of a tenant wait, and that none of them holds a text, such
 * as a code or an address, in a form a copy of the database shows.
 */
import { Then } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepStrictEqual } from "node:assert/strict";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The waiting mails of the tenant, each as the JSON form of its row. */
function queuedMailsOf(world: PlatformWorld, alias: string): Promise<string[]> {
  const { id } = requireTenant(world, alias);
  return useDatabase(superuserUrl(world), async (sql) => {
    const rows = await sql<
      { row: string }[]
    >`select row_to_json(m)::text as row from platform.mail_message m where m.tenant_id = ${id}`;
    return rows.map(({ row }) => row);
  });
}

Then(
  "the mail queue of {string} soon holds {int} mail(s)",
  { timeout: 20_000 },
  async function (this: PlatformWorld, alias: string, count: number) {
    await waitUntil(async () => ((await queuedMailsOf(this, alias)).length === count ? true : undefined), {
      timeoutMs: 15_000,
      description: `${count} waiting mails of ${alias}`,
    });
  },
);

Then(
  "no mail in the queue of {string} holds {string}",
  async function (this: PlatformWorld, alias: string, text: string) {
    const needle = interpolate(text, this.values).toLowerCase();
    const holding = (await queuedMailsOf(this, alias)).filter((row) => row.toLowerCase().includes(needle));
    deepStrictEqual(holding, []);
  },
);
