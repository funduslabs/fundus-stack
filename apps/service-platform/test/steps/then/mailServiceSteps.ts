/**
 * @file `Then` steps that read what the scenario's stand-in mail service
 * received, each post checked as the contract asks (`serviceMailsOf`). The
 * mail read last is remembered as `{mailId}` and as the last mail, so the
 * steps of `mailSteps.ts` read its text.
 */
import { Then } from "@cucumber/cucumber";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ServiceMail } from "../../support/interfaces/ServiceMail.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requireServiceMail } from "../../support/mail/requireServiceMail.ts";
import { serviceMailsOf } from "../../support/mail/serviceMailsOf.ts";

/** How long a mail may take to reach the stand-in mail service. */
const ARRIVAL_TIMEOUT_MS = 15_000;

/** Remembers a received mail as `{mailId}` and as the last mail. */
function remember(world: PlatformWorld, received: ServiceMail): void {
  const { mail } = received;
  world.values.set("mailId", mail.id);
  world.lastMail = {
    id: mail.id,
    subject: mail.subject,
    to: [mail.recipient.address],
    text: mail.text,
    html: mail.html,
  };
}

/** The posts of one mail, oldest first. */
function postsOf(world: PlatformWorld, id: string): ServiceMail[] {
  return serviceMailsOf(world).filter((received) => received.mail.id === id);
}

/** Waits for a post of the kind to the alias whose mail is not one of `except`, and remembers it. */
async function awaitMail(
  world: PlatformWorld,
  input: { kind: string; alias: string; except: readonly string[] },
) {
  const to = world.principals.get(input.alias)?.email ?? mailAddressOf(input.alias, world.scenarioId);
  const received = await waitUntil(
    () =>
      serviceMailsOf(world).find(
        ({ mail }) =>
          mail.kind === input.kind && mail.recipient.address === to && !input.except.includes(mail.id),
      ),
    { timeoutMs: ARRIVAL_TIMEOUT_MS, description: `a mail of the kind ${input.kind} to ${to}` },
  );
  remember(world, received);
}

Then(
  "the stand-in mail service receives a mail of the kind {string} to {string}",
  { timeout: 20_000 },
  async function (this: PlatformWorld, kind: string, alias: string) {
    await awaitMail(this, { kind, alias, except: [] });
  },
);

Then(
  "the stand-in mail service receives a new mail of the kind {string} to {string}",
  { timeout: 20_000 },
  async function (this: PlatformWorld, kind: string, alias: string) {
    await awaitMail(this, { kind, alias, except: [requireServiceMail(this)] });
  },
);

Then("I remember that mail as {string}", function (this: PlatformWorld, name: string) {
  this.values.set(name, requireServiceMail(this));
});

Then(
  "the stand-in mail service receives that mail {int} time(s)",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number) {
    const id = requireServiceMail(this);
    await waitUntil(() => (postsOf(this, id).length >= count ? true : undefined), {
      timeoutMs: 50_000,
      description: `${count} posts of the mail ${id}`,
    });
    strictEqual(postsOf(this, id).length, count);
  },
);

Then(
  "the mail {string} reaches the stand-in mail service no more within {int} second(s)",
  { timeout: 60_000 },
  async function (this: PlatformWorld, name: string, seconds: number) {
    const id = this.values.get(name) ?? requireServiceMail(this);
    const before = postsOf(this, id).length;
    await sleep(seconds * 1000);
    strictEqual(postsOf(this, id).length, before, `The mail ${id} was posted again.`);
  },
);

Then(
  "the stand-in mail service receives no mail within {int} second(s)",
  { timeout: 60_000 },
  async function (this: PlatformWorld, seconds: number) {
    const before = serviceMailsOf(this).length;
    await sleep(seconds * 1000);
    strictEqual(serviceMailsOf(this).length, before, "The stand-in mail service received a mail.");
  },
);

Then(
  "the posts of that mail are at least {int} second(s) apart",
  function (this: PlatformWorld, seconds: number) {
    const times = postsOf(this, requireServiceMail(this)).map((received) => received.receivedAt);
    ok(times.length > 1, "The mail was posted once.");
    for (const [index, time] of times.entries()) {
      const previous = times[index - 1];
      if (previous !== undefined) ok(time - previous >= seconds * 1000, `Posts ${time - previous} ms apart.`);
    }
  },
);

Then(
  "that mail expires at most {int} minutes after it was written",
  function (this: PlatformWorld, minutes: number) {
    const [first] = postsOf(this, requireServiceMail(this));
    ok(first !== undefined);
    const left = Date.parse(first.mail.expiresAt) - first.receivedAt;
    ok(left > 0 && left <= minutes * 60_000, `The mail expires ${left} ms after it arrived.`);
  },
);

Then("that mail names the language {string}", function (this: PlatformWorld, language: string) {
  const [first] = postsOf(this, requireServiceMail(this));
  ok(first !== undefined);
  strictEqual(first.mail.language, language);
});

Then("the stand-in mail service takes that mail", { timeout: 60_000 }, async function (this: PlatformWorld) {
  const id = requireServiceMail(this);
  const since = Number(this.values.get("mailAnswerSince") ?? 0);
  const taken = await waitUntil(() => postsOf(this, id).find((received) => received.receivedAt >= since), {
    timeoutMs: 50_000,
    description: `a post of the mail ${id} after the answer changed`,
  });
  await sleep(2000);
  const later = postsOf(this, id).filter((received) => received.receivedAt > taken.receivedAt);
  strictEqual(later.length, 0, `The mail ${id} was posted again after the mail service took it.`);
});

Then(
  "the stand-in mail service receives no mail of the kind {string} to {string} within {int} second(s)",
  { timeout: 60_000 },
  async function (this: PlatformWorld, kind: string, alias: string, seconds: number) {
    const to = this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId);
    await sleep(seconds * 1000);
    const found = serviceMailsOf(this).filter(
      ({ mail }) => mail.kind === kind && mail.recipient.address === to,
    );
    strictEqual(
      found.length,
      0,
      `The stand-in mail service received a mail of the kind ${kind} to ${alias}.`,
    );
  },
);
