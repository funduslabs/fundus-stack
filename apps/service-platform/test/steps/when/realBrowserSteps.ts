/**
 * @file `When` steps in a principal's real browser (Chromium through
 * Playwright) on a tenant origin: opening addresses, signing in with the
 * code from Mailpit, answering the authenticator step, accepting an
 * invitation and clicking. They act like a user, on labels and buttons.
 */
import { deleteMail, interpolate, waitForMail } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { Given, When } from "@cucumber/cucumber";
import {
  browserOriginOf,
  currentRealBrowserPage,
  realBrowserPage,
  serviceOriginOf,
} from "../../support/browser/realBrowser.ts";
import type { AuthenticatorApp } from "../../support/interfaces/AuthenticatorApp.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { nextAuthenticatorCode } from "../../support/totp/nextAuthenticatorCode.ts";

/** Time limit of a step that loads pages in a real browser. */
const BROWSER_STEP_TIMEOUT_MS = 45_000;

/** The address of an alias: the principal's, or the scenario's address for it. */
function emailOf(world: PlatformWorld, alias: string): string {
  return world.principals.get(alias)?.email ?? mailAddressOf(alias, world.scenarioId);
}

Given(
  "I remember the origin of tenant {string} for a real browser as {string}",
  function (this: PlatformWorld, tenant: string, name: string) {
    // As the service sees it: resources and issuers carry the host and port of the browser's requests.
    const origin = serviceOriginOf(this, tenant);
    this.values.set(name, origin);
    this.values.set(`${name}.host`, new URL(origin).host);
  },
);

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
    const mail = await waitForMail({
      mailpit: this.environment.mailpit,
      to: email,
      subject: "Your sign-in code",
    });
    await deleteMail(this.environment.mailpit, mail.id);
    const code = /code is (\d{6})/u.exec(mail.text)?.[1];
    ok(code, `The sign-in mail has no code:\n${mail.text}`);
    await page.getByLabel("Code from the email").fill(code);
    await page.getByRole("button", { name: "Verify" }).click();
  },
);

When(
  "{string} asks for a code and enters {string} in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, code: string) {
    const page = await realBrowserPage(this, alias);
    await page.getByLabel("Email").fill(emailOf(this, alias));
    await page.getByRole("button", { name: "Continue with email" }).click();
    await page.getByLabel("Code from the email").fill(code);
    await page.getByRole("button", { name: "Verify" }).click();
  },
);

When(
  "{string} enters the code of the authenticator app in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string) {
    const app = requirePrincipal(this, alias).authenticator;
    ok(app, `"${alias}" has no authenticator app.`);
    const page = await realBrowserPage(this, alias);
    await page.getByLabel("Authenticator code").fill(await nextAuthenticatorCode(app));
    await page.getByRole("button", { name: "Verify" }).click();
  },
);

When(
  "{string} accepts the invitation to tenant {string} in a real browser as {string}",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, tenant: string, displayName: string) {
    const mail = await waitForMail({
      mailpit: this.environment.mailpit,
      to: emailOf(this, alias),
      subject: `You are invited to ${requireTenant(this, tenant).alias}`,
    });
    const token = /token=([\w-]+)/u.exec(mail.text)?.[1];
    ok(token, `The invitation mail has no token:\n${mail.text}`);
    const page = await realBrowserPage(this, alias);
    await page.goto(`${browserOriginOf(this, tenant)}/invitations/accept#token=${token}`);
    await page.getByLabel("Your name").fill(displayName);
    await page.getByRole("button", { name: "Accept invitation" }).click();
  },
);

When(
  "{string} sets up an authenticator app named {string} in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, name: string) {
    const page = await realBrowserPage(this, alias);
    await page.getByLabel("Name of the app").fill(name);
    await page.getByRole("button", { name: "Continue" }).click();
    // The key below the QR code, as a user types it into the app.
    const key = await page.locator("[data-fundus=login] code").first().textContent();
    ok(key, "The enrolment shows no key.");
    const app: AuthenticatorApp = { secret: key.replaceAll(" ", ""), lastCounter: -1, recoveryCodes: [] };
    await page.getByLabel("Authenticator code").fill(await nextAuthenticatorCode(app));
    await page.getByRole("button", { name: "Verify" }).click();
  },
);

When(
  "{string} clicks {string} in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, name: string) {
    const page = await realBrowserPage(this, alias);
    await page.getByRole("button", { name: interpolate(name, this.values), exact: true }).click();
  },
);

When(
  "{string} checks {string} in the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, name: string) {
    const page = await realBrowserPage(this, alias);
    await page.getByRole("checkbox", { name }).check();
  },
);

When(
  "{string} chooses {string} in the user menu of the real browser",
  { timeout: BROWSER_STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string, item: string) {
    const page = await realBrowserPage(this, alias);
    await page.getByRole("button", { name: /^Account of / }).click();
    await page.getByRole("menuitem", { name: item }).click();
  },
);

When(
  "the real browser answers the confirmation with {string}",
  async function (this: PlatformWorld, name: string) {
    const dialog = currentRealBrowserPage(this).getByRole("alertdialog");
    await dialog.getByRole("button", { name, exact: true }).click();
  },
);
