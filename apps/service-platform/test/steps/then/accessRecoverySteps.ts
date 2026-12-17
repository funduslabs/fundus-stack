/**
 * @file `Then` steps of the server commands that restore the access of a
 * locked-out owner or operator: the events of the operator partition, the
 * open invitations of an address and what a command printed.
 */
import { interpolate, useDatabase } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The `tenant_id` of everything an operator owns (`src/shared/operatorPartition.ts`). */
const OPERATOR_PARTITION = "00000000-0000-7000-8000-000000000000";

Then(
  "the outbox of the operators holds {int} {string} event(s) about {string} by the system",
  async function (this: PlatformWorld, count: number, type: string, alias: string) {
    const operatorId = interpolate(`{${alias}.operatorId}`, this.values);
    const events = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { id: string; actorType: string }[]
        >`select distinct payload->'event'->>'id' as id, payload->'event'->'actor'->>'type' as "actorType" from platform.outbox_message where tenant_id = ${OPERATOR_PARTITION} and payload->'event'->>'type' = ${type} and payload->'event'->'data'->>'operatorId' = ${operatorId}`,
    );
    equal(events.length, count, `The outbox holds ${events.length} ${type} events, not ${count}.`);
    for (const event of events)
      equal(event.actorType, "system", `The actor of ${type} is ${event.actorType}.`);
  },
);

Then(
  "the tenant {string} has {int} open invitation(s) of {string}",
  async function (this: PlatformWorld, tenant: string, count: number, alias: string) {
    const tenantId = requireTenant(this, tenant).id;
    const email = mailAddressOf(alias, this.scenarioId);
    const [row] = await useDatabase(
      superuserUrl(this),
      (sql) =>
        sql<
          { count: number }[]
        >`select count(*)::int as count from platform.directory_invitation where tenant_id = ${tenantId} and email = ${email} and status = 'pending' and expires_at > now()`,
    );
    equal(row?.count, count);
  },
);

Then("the command printed no token of that mail", function (this: PlatformWorld) {
  ok(this.lastMail, "No mail was read yet.");
  ok(this.lastCommand !== undefined, "No command ran.");
  const token = /token=([\w-]+)/u.exec(this.lastMail.text)?.[1];
  ok(token, `The mail has no token:\n${this.lastMail.text}`);
  const printed = this.lastCommand.stdout + this.lastCommand.stderr;
  ok(!printed.includes(token), "The command printed the token of the mail.");
});
