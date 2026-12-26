import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import { createMailServiceClient } from "@fundusstack/server-sdk/mail";
import { SIGNING_SECRET } from "../support/constants.ts";
import { documentOf } from "../support/documentOf.ts";
import { serviceOf } from "../support/environment.ts";
import { exchange } from "../support/exchange.ts";
import type { IMailWorld } from "../support/interfaces/IMailWorld.ts";
import { mailOf } from "../support/mailOf.ts";
import { postMail } from "../support/postMail.ts";
import { signedHeadersOf } from "../support/signedHeadersOf.ts";

/** The mail of the scenario. */
function mailOfWorld(world: IMailWorld): NonNullable<IMailWorld["mail"]> {
  if (world.mail === undefined) throw new Error("The scenario has built no mail yet.");
  return world.mail;
}

Given("the configuration {string} of the service", async function (this: IMailWorld, name: string) {
  this.service = await serviceOf(name);
});

When(
  "the platform posts a {string} mail to {string}",
  async function (this: IMailWorld, kind: string, recipient: string) {
    this.mail = mailOf(kind, recipient);
    await postMail(this, this.mail);
  },
);

When(
  "the platform posts a {string} mail to {string} that expired a minute ago",
  async function (this: IMailWorld, kind: string, recipient: string) {
    this.mail = { ...mailOf(kind, recipient), expiresAt: new Date(Date.now() - 60_000).toISOString() };
    await postMail(this, this.mail);
  },
);

When("the platform posts the same mail again", async function (this: IMailWorld) {
  await postMail(this, mailOfWorld(this));
});

When("the platform posts the same mail at the same time twice", async function (this: IMailWorld) {
  const mail = mailOfWorld(this);
  await Promise.all([postMail(this, mail), postMail(this, mail)]);
});

When(
  "the client of the platform sends a {string} mail to {string}",
  async function (this: IMailWorld, kind: string, recipient: string) {
    if (this.service === undefined) throw new Error("The scenario names no configuration of the service.");
    this.mail = mailOf(kind, recipient);
    const client = createMailServiceClient({ url: this.service.url, secret: SIGNING_SECRET });
    assert.ok(client.isOk, "The client of the platform refused the URL or the secret.");
    const sent = await client.value.send(this.mail);
    this.clientAnswer = sent.isOk ? { isOk: true } : { isOk: false, code: sent.error.code };
  },
);

Then("the client has handed the mail over", function (this: IMailWorld) {
  assert.deepEqual(this.clientAnswer, { isOk: true });
});

When("the platform posts a signed document without a subject", async function (this: IMailWorld) {
  const { id, subject: _subject, ...attributes } = mailOf("sign-in-code", "no-subject@example.com");
  const body = JSON.stringify({ data: { type: "mails", id, attributes } });
  await exchange(this, {
    method: "POST",
    path: "/mails",
    headers: {
      "content-type": "application/vnd.api+json",
      ...signedHeadersOf({ id, body, secret: SIGNING_SECRET }),
    },
    body,
  });
});

When("the platform posts a mail signed under another ID", async function (this: IMailWorld) {
  const body = documentOf(mailOf("sign-in-code", "other-id@example.com"));
  const headers = signedHeadersOf({ id: randomUUID(), body, secret: SIGNING_SECRET });
  await exchange(this, {
    method: "POST",
    path: "/mails",
    headers: { "content-type": "application/vnd.api+json", ...headers },
    body,
  });
});

When("the platform posts a mail of {int} MiB", async function (this: IMailWorld, size: number) {
  const mail = { ...mailOf("sign-in-code", "large@example.com"), text: "x".repeat(size * 1_048_576) };
  await postMail(this, mail);
});

When("the platform posts a mail as {string}", async function (this: IMailWorld, mediaType: string) {
  const mail = mailOf("sign-in-code", "media-type@example.com");
  const body = documentOf(mail);
  await exchange(this, {
    method: "POST",
    path: "/mails",
    headers: { "content-type": mediaType, ...signedHeadersOf({ id: mail.id, body, secret: SIGNING_SECRET }) },
    body,
  });
});
