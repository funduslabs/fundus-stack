import { Then, When } from "@cucumber/cucumber";
import { SIGNING_SECRET } from "../support/constants.ts";
import { documentOf } from "../support/documentOf.ts";
import { exchange } from "../support/exchange.ts";
import type { IMailWorld } from "../support/interfaces/IMailWorld.ts";
import { mailOf } from "../support/mailOf.ts";
import { signedHeadersOf } from "../support/signedHeadersOf.ts";

/** Another secret than the one the service knows. */
const OTHER_SECRET = `whsec_${Buffer.from("a-secret-the-service-does-not-know").toString("base64")}`;

/** The headers of each way of posting a mail the platform did not sign. */
const UNSIGNED: Readonly<Record<string, (id: string, body: string) => Record<string, string>>> = {
  "without a signature": () => ({}),
  "signed with another secret": (id, body) => signedHeadersOf({ id, body, secret: OTHER_SECRET }),
  "signed ten minutes ago": (id, body) =>
    signedHeadersOf({ id, body, secret: SIGNING_SECRET, signedAt: new Date(Date.now() - 10 * 60_000) }),
  "with a body changed after signing": (id, body) =>
    signedHeadersOf({ id, body: body.replace("Dein", "Ihr"), secret: SIGNING_SECRET }),
};

When(
  /^a mail to "([^"]+)" is posted (.+)$/u,
  async function (this: IMailWorld, recipient: string, how: string) {
    const headersOf = UNSIGNED[how];
    if (headersOf === undefined) throw new Error(`No way of posting is named "${how}".`);
    const mail = mailOf("sign-in-code", recipient);
    const body = documentOf(mail);
    await exchange(this, {
      method: "POST",
      path: "/mails",
      headers: { "content-type": "application/vnd.api+json", ...headersOf(mail.id, body) },
      body,
    });
  },
);

When("the status is asked with another secret", async function (this: IMailWorld) {
  const id = crypto.randomUUID();
  await exchange(this, {
    method: "GET",
    path: "/status",
    headers: signedHeadersOf({ id, body: "", secret: OTHER_SECRET }),
  });
});

When("the platform asks for the status", async function (this: IMailWorld) {
  const id = crypto.randomUUID();
  await exchange(this, {
    method: "GET",
    path: "/status",
    headers: signedHeadersOf({ id, body: "", secret: SIGNING_SECRET }),
  });
});

When("a probe asks {string}", async function (this: IMailWorld, path: string) {
  await exchange(this, { method: "GET", path, headers: {} });
});

Then("the status names the contract version {string}", function (this: IMailWorld, version: string) {
  if (this.clientAnswer?.contractVersion !== version) {
    throw new Error(`The client of the platform answered ${JSON.stringify(this.clientAnswer)}.`);
  }
});
