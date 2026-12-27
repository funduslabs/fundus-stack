/**
 * @file `Then` steps on the page a real browser (Chromium) shows last. They
 * wait for what they look for, since pages load asynchronously.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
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
