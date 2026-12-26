/**
 * @file `Then` steps of a self-hosted installation with `platform.setup`:
 * its tenant at its address, the invitation mails and the outcome of a
 * server command.
 */
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { equal, ok } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { callAsClient } from "../../support/http/callAsClient.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailboxOf } from "../../support/mail/mailboxOf.ts";

/** How long a mail that must not come is waited for. */
const NO_MORE_MAIL_MS = 1_000;

Then(
  "the setup section created the tenant {string} named {string} at the address {string}",
  async function (this: PlatformWorld, alias: string, name: string, address: string) {
    const host = interpolate(address, this.values);
    const configuration = (await callAsClient({
      environment: this.environment,
      client: createTestClient(),
      method: "GET",
      host,
      path: "/.well-known/openid-configuration",
      expectedStatus: 200,
    })) as { readonly issuer?: string };
    ok(configuration.issuer?.includes(host), `The issuer ${configuration.issuer} is not at ${host}.`);
    // Id and slug are read once the owner accepted the invitation (`accepts the invitation of the installation`).
    const known = this.tenants.get(alias);
    this.tenants.set(alias, { id: "", slug: "", ...known, alias, host });
    this.values.set(`${alias}.host`, host);
    this.values.set(`${alias}.organisation`, name);
  },
);

Then(
  "{string} got exactly {int} mail(s) with the subject {string}",
  async function (this: PlatformWorld, alias: string, count: number, subject: string) {
    const to = this.values.get(`${alias}.email`) ?? "";
    const mails = () =>
      mailboxOf(this.environment.webhookReceiver, to).filter((mail) => mail.subject === subject).length;
    await waitUntil(() => (mails() >= count ? true : undefined), {
      timeoutMs: 10_000,
      description: `${count} mails to ${to} with the subject "${subject}"`,
    });
    await sleep(NO_MORE_MAIL_MS);
    equal(mails(), count);
  },
);

Then("the command succeeds and says {string}", function (this: PlatformWorld, message: string) {
  const result = this.lastCommand;
  ok(result !== undefined, "No command ran.");
  equal(result.exitCode, 0, result.stderr);
  const expected = interpolate(message, this.values);
  ok(result.stdout.includes(expected), `The command does not say "${expected}":\n${result.stdout}`);
});

Then("the command fails and says {string}", function (this: PlatformWorld, message: string) {
  const result = this.lastCommand;
  ok(result !== undefined, "No command ran.");
  equal(result.exitCode, 1, result.stdout);
  const expected = interpolate(message, this.values);
  ok(result.stderr.includes(expected), `The command does not say "${expected}":\n${result.stderr}`);
});
