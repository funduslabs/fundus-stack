/**
 * @file `Then` steps that read mail from Mailpit: sign-in codes,
 * invitations. Addresses are per scenario (`mailAddressOf`).
 */
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { readMail } from "../../support/mailpit/readMail.ts";
import { searchMails } from "../../support/mailpit/searchMails.ts";
import { waitForMail } from "../../support/mailpit/waitForMail.ts";
import { waitUntil } from "../../support/waitUntil.ts";

Then(
  "{string} receives a mail with the subject {string}",
  async function (this: PlatformWorld, alias: string, subject: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    this.lastMail = await waitForMail({ mailpit: this.environment.mailpit, to, subject });
  },
);

Then("the mail contains {string}", function (this: PlatformWorld, template: string) {
  ok(this.lastMail, "No mail was read yet.");
  const text = interpolate(template, this.values);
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

Then(
  "{string} receives {int} mails with the subject {string}",
  async function (this: PlatformWorld, alias: string, count: number, subject: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    const newest = await waitUntil(
      async () => {
        const mails = (await searchMails(this.environment.mailpit, to)).filter(
          (mail) => mail.Subject === subject,
        );
        return mails.length >= count ? mails[0] : undefined;
      },
      { timeoutMs: 10_000, description: `${count} mails to ${to} with the subject "${subject}"` },
    );
    this.lastMail = await readMail(this.environment.mailpit, newest.ID);
  },
);
