/**
 * @file `Then` steps for the privacy notice below a mail (`TEST_PRIVACY`),
 * in the HTML and the plain text, and for the mails of every kind.
 */
import { MAIL_KINDS } from "@fundusstack/server-sdk/mail";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { serviceMailsOf } from "../../support/mail/serviceMailsOf.ts";
import { TEST_PRIVACY } from "../../support/mail/TEST_PRIVACY.ts";

/** What the link and the line about who is responsible say, by language. */
const TEXTS = {
  en: { link: "Privacy notice", controller: "Responsible: " },
  de: { link: "Datenschutzerklärung", controller: "Verantwortlich: " },
} as const;

/** The two formats of a mail. */
interface MailBodies {
  readonly html: string;
  readonly text: string;
}

/** Fails unless both formats link the notice of the language and no other. */
function checkNotice({ html, text }: MailBodies, language: string): void {
  const known = language === "de" ? "de" : "en";
  const other = known === "de" ? "en" : "de";
  const url = TEST_PRIVACY.noticeUrls[known];
  ok(html.includes(`<html lang="${known}"`), `The HTML is not in "${known}":\n${html}`);
  ok(
    new RegExp(`<a [^>]*href="${url}"[^>]*>${TEXTS[known].link}</a>`, "u").test(html),
    `The HTML does not link ${url}:\n${html}`,
  );
  ok(
    text.split("\n").includes(`${TEXTS[known].link}: ${url}`),
    `The plain text does not link ${url}:\n${text}`,
  );
  for (const body of [html, text])
    ok(!body.includes(TEST_PRIVACY.noticeUrls[other]), `The mail links the notice in "${other}":\n${body}`);
}

/** Whether a format of a mail says who is responsible, in any language. */
function namesController(body: string): boolean {
  return Object.values(TEXTS).some(({ controller }) => body.includes(controller));
}

/** The mail read last. */
function lastMailOf(world: PlatformWorld): MailBodies {
  ok(world.lastMail, "No mail was read yet.");
  return world.lastMail;
}

Then(
  "the mail links the privacy notice in {string} and says who is responsible",
  function (this: PlatformWorld, language: string) {
    const mail = lastMailOf(this);
    checkNotice(mail, language);
    const known = language === "de" ? "de" : "en";
    const line = `${TEXTS[known].controller}${TEST_PRIVACY.controller[known]}`;
    ok(mail.text.split("\n").includes(line), `The plain text does not say "${line}":\n${mail.text}`);
    ok(mail.html.includes(line.replaceAll("&", "&amp;")), `The HTML does not say "${line}":\n${mail.html}`);
  },
);

Then("the mail names no privacy notice and nobody responsible", function (this: PlatformWorld) {
  const { html, text } = lastMailOf(this);
  for (const body of [html, text]) {
    ok(!body.includes("kestrel.example"), `The mail links a privacy notice:\n${body}`);
    ok(!Object.values(TEXTS).some(({ link }) => body.includes(link)), `The mail names a notice:\n${body}`);
    ok(!namesController(body), `The mail says who is responsible:\n${body}`);
  }
});

// A new kind of `MAIL_KINDS` fails here until the scenario causes such a mail, and then unless it links the notice.
Then(
  "a mail of every kind arrives in {string}, each with the privacy notice and nobody responsible",
  { timeout: 30_000 },
  async function (this: PlatformWorld, language: string) {
    await waitUntil(
      () => {
        const mails = serviceMailsOf(this).map(({ mail }) => mail);
        const arrived = new Set(mails.filter((mail) => mail.language === language).map(({ kind }) => kind));
        return MAIL_KINDS.every((kind) => arrived.has(kind)) ? true : undefined;
      },
      { timeoutMs: 20_000, description: `a mail in "${language}" of each kind: ${MAIL_KINDS.join(", ")}` },
    );
    for (const { mail } of serviceMailsOf(this)) {
      checkNotice(mail, mail.language);
      for (const body of [mail.html, mail.text])
        ok(!namesController(body), `The mail ${mail.kind} says who is responsible:\n${body}`);
    }
  },
);
