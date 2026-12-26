/**
 * @file Steps of two changes of single sign-on that meet: the row of the
 * identity provider is held until both wait, so they always overlap.
 */
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import type { Sql } from "postgres";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** What became of the two changes of a scenario. */
const outcomes = new WeakMap<PlatformWorld, readonly PromiseSettledResult<unknown>[]>();

/** Waits until this many connections to the database wait for a lock. */
async function awaitWaiting(sql: Sql, count: number): Promise<void> {
  await waitUntil(
    async () => {
      const rows = await sql`select 1 from pg_stat_activity
        where datname = current_database() and wait_event_type = 'Lock'`;
      return rows.length >= count ? true : undefined;
    },
    { timeoutMs: 10_000, intervalMs: 50, description: `${count} changes to wait for a lock` },
  );
}

When(
  "{string} disables the identity provider {string} of {string} and, while that waits, enforces single sign-on",
  { timeout: 40_000 },
  async function (this: PlatformWorld, principal: string, name: string, tenant: string) {
    const { id: tenantId, host } = requireTenant(this, tenant);
    const providerId = this.values.get(name);
    ok(providerId !== undefined, `The scenario has no identity provider "${name}".`);
    const change = (path: string, data: object): Promise<unknown> =>
      callAsClient({
        environment: this.environment,
        client: requirePrincipal(this, principal).client,
        method: "PATCH",
        host,
        path,
        headers: { "if-match": "*" },
        body: { data },
        expectedStatus: 200,
      });
    const changes = await useDatabase(superuserUrl(this), async (watcher) =>
      useDatabase(superuserUrl(this), async (holder) =>
        holder.begin(async (transaction) => {
          await transaction`select 1 from platform.identity_identity_provider where id = ${providerId} for update`;
          const disabled = change(`/api/platform/v1/identity-providers/${providerId}`, {
            type: "identity-providers",
            id: providerId,
            attributes: { status: "disabled" },
          });
          await awaitWaiting(watcher, 1);
          const enforced = change("/api/platform/v1/organization", {
            type: "organizations",
            id: tenantId,
            attributes: { settings: { security: { isSsoEnforced: true } } },
          });
          await awaitWaiting(watcher, 2);
          // Not awaited here: they go on once this transaction has given the row back.
          return { settled: Promise.allSettled([disabled, enforced]) };
        }),
      ),
    );
    outcomes.set(this, await changes.settled);
  },
);

Then("both changes are carried out", function (this: PlatformWorld) {
  const settled = outcomes.get(this) ?? [];
  ok(settled.length === 2, "The scenario made no two changes.");
  for (const outcome of settled)
    ok(outcome.status === "fulfilled", String(outcome.status === "rejected" && outcome.reason));
});
