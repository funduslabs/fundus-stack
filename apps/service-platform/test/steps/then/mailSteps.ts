/**
 * @file `Then` steps that read the mails the stand-in mail services took:
 * sign-in codes, invitations. Addresses are per scenario (`mailAddressOf`).
 */
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { mailboxOf } from "../../support/mail/mailboxOf.ts";
import { waitForMailboxMail } from "../../support/mail/waitForMailboxMail.ts";

Then(
  "{string} receives a mail with the subject {string}",
  async function (this: PlatformWorld, alias: string, subject: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    this.lastMail = await waitForMailboxMail({
      receiver: this.environment.webhookReceiver,
      to,
      subjects: [subject],
    });
  },
);

// Operators have one address in every scenario, so what the mail lists tells whose it is.
Then(
  "{string} receives a mail with the subject {string} that contains {string}",
  async function (this: PlatformWorld, alias: string, subject: string, template: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    const text = interpolate(template, this.values);
    this.lastMail = await waitUntil(
      () =>
        mailboxOf(this.environment.webhookReceiver, to).find(
          (mail) => mail.subject === subject && mail.text.includes(text),
        ),
      { timeoutMs: 10_000, description: `a mail to ${to} with the subject "${subject}" and "${text}"` },
    );
  },
);

// Absence can only be checked at a moment: wait for a mail sent later first.
Then(
  "{string} has received no mail with the subject {string}",
  async function (this: PlatformWorld, alias: string, subject: string) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    const mails = mailboxOf(this.environment.webhookReceiver, to).filter((mail) => mail.subject === subject);
    ok(mails.length === 0, `${to} received ${mails.length} mails with the subject "${subject}".`);
  },
);

Then("no mail was sent to {string}", function (this: PlatformWorld, address: string) {
  const to = interpolate(address, this.values).toLowerCase();
  ok(mailboxOf(this.environment.webhookReceiver, to).length === 0, `${to} received a mail.`);
});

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
    this.lastMail = await waitUntil(
      () => {
        const mails = mailboxOf(this.environment.webhookReceiver, to).filter(
          (mail) => mail.subject === subject,
        );
        return mails.length >= count ? mails[0] : undefined;
      },
      { timeoutMs: 10_000, description: `${count} mails to ${to} with the subject "${subject}"` },
    );
  },
);
