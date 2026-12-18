/**
 * @file `Then` steps of the deletion of a disabled product's data: whether it
 * still waits, and the reminders the operators get.
 */
import { Then } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing";
import { equal, ok } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { hasProductDeletion } from "../../support/deletion/hasProductDeletion.ts";
import { mailsContaining } from "../../support/deletion/mailsContaining.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";

/** Longer than a round of the worker that sends the reminders, which the tests run every 200 ms. */
const ABSENCE_WAIT_MS = 1_500;

Then(
  "the data of the product {string} of tenant {string} is not deleted",
  async function (this: PlatformWorld, product: string, tenant: string) {
    ok(await hasProductDeletion(this, { product, tenant }), "Nothing waits to be deleted any more.");
  },
);

Then(
  "{string} receives a mail with the subject {string} that lists {string}",
  async function (this: PlatformWorld, alias: string, subject: string, template: string) {
    const to = requirePrincipal(this, alias).email;
    const text = interpolate(template, this.values);
    this.lastMail = await waitUntil(async () => (await mailsContaining(this, { to, subject, text }))[0], {
      timeoutMs: 10_000,
      description: `a mail to ${to} that lists "${text}"`,
    });
  },
);

Then(
  "{string} has {int} mails with the subject {string} that list {string}",
  async function (this: PlatformWorld, alias: string, count: number, subject: string, template: string) {
    const to = requirePrincipal(this, alias).email;
    const text = interpolate(template, this.values);
    // The mails that are due first, however slow the round; then a while in which no further one may come.
    await waitUntil(
      async () => (await mailsContaining(this, { to, subject, text })).length >= count || undefined,
      {
        timeoutMs: 10_000,
        description: `${count} mails to ${to} that list "${text}"`,
      },
    );
    await sleep(ABSENCE_WAIT_MS);
    const mails = await mailsContaining(this, { to, subject, text });
    equal(mails.length, count);
  },
);
