/**
 * @file `Then` steps of the server commands that restore the access of a
 * locked-out owner or operator: the open invitations of an address and what
 * a command printed.
 */
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { equal, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { readAsOwner } from "../../support/http/readAsOwner.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

Then(
  "the tenant {string} has {int} open invitation(s) of {string}",
  async function (this: PlatformWorld, tenant: string, count: number, alias: string) {
    const email = encodeURIComponent(mailAddressOf(alias, this.scenarioId));
    const document = await readAsOwner(this, {
      tenant,
      path: `/api/platform/v1/organization/invitations?filter[status]=pending&filter[email]=${email}`,
    });
    const invitations = readJsonPointer(document, "/data");
    equal(Array.isArray(invitations) ? invitations.length : undefined, count);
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
