/**
 * @file Database test (policy 06 § 6.6) of when a demo was handed over and
 * how many people it has had: people who join while the row of the demo is
 * held, so they always overlap, and demos of an earlier version.
 */
import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { deepEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { awaitWaiting } from "../../support/database/awaitWaiting.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import { createUserThroughApi } from "../../support/directory/createUserThroughApi.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import { acceptInvitationThroughApi } from "../../support/identity/acceptInvitationThroughApi.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** Starts the changes while the row of the demo is held and gives it back once all of them wait. */
async function runAtOnce(
  world: PlatformWorld,
  alias: string,
  changes: readonly (() => Promise<unknown>)[],
): Promise<void> {
  const { id } = requireTenant(world, alias);
  const { started } = await useDatabase(superuserUrl(world), async (watcher) =>
    useDatabase(superuserUrl(world), async (holder) =>
      holder.begin(async (transaction) => {
        await transaction`select 1 from platform.tenancy_tenant where id = ${id} for update`;
        const running = Promise.allSettled(changes.map((change) => change()));
        await awaitWaiting(watcher, changes.length);
        // Not awaited here: they go on once this transaction has given the row back.
        return { started: running };
      }),
    ),
  );
  const outcomes = await started;
  deepEqual(
    outcomes.flatMap((outcome) => (outcome.status === "rejected" ? [String(outcome.reason)] : [])),
    [],
  );
}

When(
  "{string} and {string} accept their invitations of {string} to {string} at the same moment",
  { timeout: 40_000 },
  async function (this: PlatformWorld, first: string, second: string, principal: string, alias: string) {
    const tenant = requireTenant(this, alias);
    const people = [first, second].map((person) => ({
      displayName: person,
      email: mailAddressOf(person, this.scenarioId),
    }));
    for (const { email } of people) {
      await callAsClient({
        environment: this.environment,
        client: requirePrincipal(this, principal).client,
        method: "POST",
        host: tenant.host,
        path: "/api/platform/v1/organization/invitations",
        body: { data: { type: "invitations", attributes: { email } } },
        expectedStatus: 201,
      });
    }
    await runAtOnce(
      this,
      alias,
      people.map(
        (person) => () =>
          acceptInvitationThroughApi({
            ...person,
            environment: this.environment,
            client: createTestClient(),
            tenant,
          }),
      ),
    );
  },
);

When(
  "{string} creates the users {string} and {string} in {string} at the same moment",
  { timeout: 40_000 },
  async function (this: PlatformWorld, principal: string, first: string, second: string, tenant: string) {
    await runAtOnce(
      this,
      tenant,
      [first, second].map((alias) => () => createUserThroughApi(this, { principal, alias, tenant })),
    );
  },
);

Given(
  "the database has the demo {string} in the phase {string}",
  async function (this: PlatformWorld, alias: string, phase: string) {
    const id = createUuidV7();
    const slug = `${alias}-${this.scenarioId}`;
    const host = `${slug}.platform.test`;
    this.tenants.set(alias, { id, alias, slug, host });
    const closedAt = phase === "closing" ? new Date() : null;
    await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql`insert into platform.tenancy_tenant (id, slug, host, name, is_demo, expires_at, phase, closed_at) values (${id}, ${slug}, ${host}, ${alias}, true, now() + interval '14 days', ${phase}, ${closedAt})`,
    );
  },
);

Then(
  /^the hand-over of the demo "([^"]+)" is unknown and its number of people is (unknown|\d+)$/u,
  async function (this: PlatformWorld, alias: string, count: string) {
    const { id } = requireTenant(this, alias);
    const rows = await useDatabase(
      superuserUrl(this),
      (sql) => sql`select handed_over_at, people_count from platform.tenancy_tenant where id = ${id}`,
    );
    deepEqual(
      [...rows],
      [{ handed_over_at: null, people_count: count === "unknown" ? null : Number(count) }],
    );
  },
);
