/**
 * @file `Then` steps that read mail from Mailpit: sign-in codes,
 * invitations. Addresses are per scenario (`mailAddressOf`).
 */
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { waitForMail } from "../../support/mailpit/waitForMail.ts";

Then(
  "{string} receives a mail with the subject {string}",
  async function (this: PlatformWorld, alias: string, subject: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    this.lastMail = await waitForMail({ mailpit: this.environment.mailpit, to, subject });
  },
);

Then("the mail contains {string}", function (this: PlatformWorld, text: string) {
  ok(this.lastMail, "No mail was read yet.");
  ok(this.lastMail.text.includes(text), `The mail does not contain "${text}":\n${this.lastMail.text}`);
});

Then(
  "I remember the text matching {string} in the mail as {string}",
  function (this: PlatformWorld, pattern: string, name: string) {
    ok(this.lastMail, "No mail was read yet.");
    const match = new RegExp(pattern).exec(this.lastMail.text);
    ok(match, `The mail has no text matching /${pattern}/:\n${this.lastMail.text}`);
    this.values.set(name, match[1] ?? match[0]);
  },
);
