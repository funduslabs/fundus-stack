/**
 * @file `Then` steps on the page a real browser (Chromium) shows last, and
 * on the redirects it made to an application. Steps that look for
 * something wait for it, since pages load and answer asynchronously.
 */
import { interpolate, waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { currentRealBrowserPage } from "../../support/browser/realBrowser.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** How long a step waits for the page, in milliseconds. */
const WAIT_MS = 15_000;

/**
 * Waits for `find` on the current page; fails with the page's address,
 * headings and alerts, never its whole text, which can hold an
 * authenticator key or recovery codes.
 */
async function waitForBrowser(world: PlatformWorld, description: string, find: () => Promise<void>) {
  const page = currentRealBrowserPage(world);
  try {
    await find();
  } catch (error) {
    const shown = await page
      .locator("h1, [role=alert]")
      .allInnerTexts()
      .catch(() => []);
    const address = new URL(page.url());
    throw new Error(
      `${description} not found at ${address.origin}${address.pathname}\nShown: ${shown.join(" | ")}\nErrors: ${world.browserErrors.join("\n")}`,
      { cause: error },
    );
  }
}

Then("the real browser shows the heading {string}", async function (this: PlatformWorld, heading: string) {
  const name = interpolate(heading, this.values);
  await waitForBrowser(this, `The heading "${name}"`, () =>
    currentRealBrowserPage(this)
      .getByRole("heading", { level: 1, name, exact: true })
      .waitFor({ timeout: WAIT_MS }),
  );
});

Then("the real browser shows {string}", async function (this: PlatformWorld, text: string) {
  const expected = interpolate(text, this.values);
  await waitForBrowser(this, `The text "${expected}"`, () =>
    currentRealBrowserPage(this).getByText(expected, { exact: false }).first().waitFor({ timeout: WAIT_MS }),
  );
});

Then(
  "the real browser returned to the application with the state {string}",
  async function (this: PlatformWorld, state: string) {
    const redirect = await waitUntil(
      () =>
        this.browserRedirects.find((url) => new URL(url).searchParams.get("state") === state) ?? undefined,
      { timeoutMs: WAIT_MS, description: `a redirect to the application with the state "${state}"` },
    );
    this.values.set("redirect", redirect);
  },
);

Then(
  "I remember the parameter {string} of that redirect as {string}",
  function (this: PlatformWorld, parameter: string, name: string) {
    const redirect = this.values.get("redirect");
    ok(redirect, "The real browser returned to no application yet.");
    const value = new URL(redirect).searchParams.get(parameter);
    ok(value !== null, `${redirect} has no parameter "${parameter}".`);
    this.values.set(name, value);
  },
);

Then(
  "the parameter {string} of that redirect is {string}",
  function (this: PlatformWorld, parameter: string, expected: string) {
    const redirect = this.values.get("redirect");
    ok(redirect, "The real browser returned to no application yet.");
    deepStrictEqual(new URL(redirect).searchParams.get(parameter), interpolate(expected, this.values));
  },
);

Then("the real browser is at {string}", async function (this: PlatformWorld, path: string) {
  const expected = interpolate(path, this.values);
  const page = currentRealBrowserPage(this);
  await waitForBrowser(this, `The address ${expected}`, () =>
    page.waitForURL((url) => `${url.pathname}${url.search}${url.hash}` === expected, { timeout: WAIT_MS }),
  );
});

Then("I remember the address of the real browser as {string}", function (this: PlatformWorld, name: string) {
  const url = new URL(currentRealBrowserPage(this).url());
  this.values.set(name, `${url.pathname}${url.search}`);
});
