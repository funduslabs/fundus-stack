import { strict as assert } from "node:assert";
import { Given, Then, When } from "@cucumber/cucumber";
import { searchMails, waitForMail } from "@fundusstack/testing-sdk/environment";
import { SENDER } from "../support/constants.ts";
import { mailServerOf } from "../support/environment.ts";
import type { IMailWorld } from "../support/interfaces/IMailWorld.ts";
import { mailpitRaw } from "../support/mailpitRaw.ts";
import { setChaos } from "../support/setChaos.ts";

/** The names of the Mailpit containers. */
type IMailServerName = "plain" | "auth" | "chaos";

/** A name of a Mailpit as a feature writes it. */
function mailServerName(name: string): IMailServerName {
  if (name === "plain" || name === "auth" || name === "chaos") return name;
  throw new Error(`No Mailpit is named "${name}".`);
}

/** The source of the mail the scenario found in Mailpit, with its line breaks unfolded. */
async function receivedSource(world: IMailWorld): Promise<string> {
  if (world.received === undefined) throw new Error("The scenario has found no mail in Mailpit yet.");
  const { endpoint } = await mailServerOf(world.received.mailServer);
  return (await mailpitRaw(endpoint.apiUrl, world.received.id)).replaceAll(/\r?\n[ \t]+/gu, " ");
}

Then(
  "Mailpit {string} has the mail to {string}",
  async function (this: IMailWorld, name: string, recipient: string) {
    if (this.mail === undefined) throw new Error("The scenario has built no mail yet.");
    const mailServer = mailServerName(name);
    const { endpoint } = await mailServerOf(mailServer);
    const message = await waitForMail({ mailpit: endpoint, to: recipient, subject: this.mail.subject });
    this.received = { mailServer, id: message.id };
  },
);

Then(
  "Mailpit {string} has {int} mail(s) to {string}",
  async function (this: IMailWorld, name: string, count: number, recipient: string) {
    const { endpoint } = await mailServerOf(mailServerName(name));
    // A mail that was wrongly sent reaches Mailpit within this time.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    assert.equal((await searchMails(endpoint, recipient)).length, count);
  },
);

Then(
  "the mail has the HTML and the plain text of the platform as {string}",
  async function (this: IMailWorld, mediaType: string) {
    if (this.mail === undefined) throw new Error("The scenario has built no mail yet.");
    const source = await receivedSource(this);
    assert.match(source, new RegExp(`Content-Type: ${mediaType};`, "iu"));
    assert.match(source, /Content-Type: text\/plain/iu);
    assert.match(source, /Content-Type: text\/html/iu);
    const { endpoint } = await mailServerOf(this.received?.mailServer ?? "plain");
    const message = await waitForMail({
      mailpit: endpoint,
      to: this.mail.recipient.address,
      subject: this.mail.subject,
    });
    assert.equal(message.text.trim(), this.mail.text);
    assert.ok(message.html.includes("<strong>482915</strong>"), message.html);
  },
);

Then(
  "the mail is from the sender of the platform, in its language, with a Message-ID of its ID",
  async function (this: IMailWorld) {
    if (this.mail === undefined) throw new Error("The scenario has built no mail yet.");
    const source = await receivedSource(this);
    assert.match(source, new RegExp(`^From: ${SENDER.name} <${SENDER.address}>`, "mu"));
    assert.match(
      source,
      new RegExp(`^To: ${this.mail.recipient.name} <${this.mail.recipient.address}>`, "mu"),
    );
    assert.match(source, new RegExp(`^Content-Language: ${this.mail.language}`, "mu"));
    assert.match(source, new RegExp(`^Message-ID: <${this.mail.id}@fundus\\.example>`, "imu"));
  },
);

Given("the mail server refuses every recipient with {int}", async function (code: number) {
  await setChaos({ Recipient: { ErrorCode: code, Probability: 100 } });
});

When("the mail server takes mails again", async function () {
  await setChaos({});
});
