/**
 * @file `When` steps in a principal's real browser (Chromium through
 * Playwright) on a tenant origin: opening addresses and signing in with the
 * code from the stand-in mail service. They act like a user, on labels and buttons.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { forgetMail } from "../../support/mail/mailboxOf.ts";
import { waitForCodeMail } from "../../support/mail/waitForCodeMail.ts";
import { ok } from "node:assert/strict";
import { When } from "@cucumber/cucumber";
import { browserOriginOf, realBrowserPage } from "../../support/browser/realBrowser.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

/** Time limit of a step that loads pages in a real browser. */
const BROWSER_STEP_TIMEOUT_MS = 45_000;

/** The address of an alias: the principal's, or the scenario's address for it. */
function emailOf(world: PlatformWorld, alias: string): string {
  return world.principals.get(alias)?.email ?? mailAddressOf(alias, world.scenarioId);
}

When(
  "{string} opens {string} of tenant {string} in a real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, principal: string, path: string, tenant: string) {
    const page = await realBrowserPage(this, principal);
    await page.goto(new URL(interpolate(path, this.values), browserOriginOf(this, tenant)).href);
  },
);

When(
  "{string} signs in with the code from the email in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string) {
    const page = await realBrowserPage(this, alias);
    const email = emailOf(this, alias);
    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Continue with email" }).click();
    const mail = await waitForCodeMail(this.environment.webhookReceiver, email);
    forgetMail(mail.id);
    const code = /^(\d{6})$/mu.exec(mail.text)?.[1];
    ok(code, `The sign-in mail has no code:\n${mail.text}`);
    await page.getByLabel("Code from the email").fill(code);
    await page.getByRole("button", { name: "Verify" }).click();
  },
);
