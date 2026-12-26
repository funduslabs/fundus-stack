/**
 * @file Steps that use the page a real browser (Chromium through
 * Playwright) shows last, as a user does: on buttons, links and labelled
 * fields. Each waits for what it needs, since pages load asynchronously.
 */
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { equal } from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { currentRealBrowserPage } from "../../support/browser/realBrowser.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** How long a step waits for the page, in milliseconds. */
const WAIT_MS = 15_000;

/** Time limit of a step, longer than the wait, so the step can say what it missed. */
const STEP = { timeout: 2 * WAIT_MS } as const;

/** The ARIA role of what a user clicks, by its name in a step. */
const ROLES = {
  button: "button",
  link: "link",
  tab: "tab",
  "menu item": "menuitem",
  checkbox: "checkbox",
} as const;

When(
  /^the user clicks the (button|link|tab|menu item|checkbox) "([^"]*)" in the real browser$/u,
  STEP,
  async function (this: PlatformWorld, role: keyof typeof ROLES, name: string) {
    await currentRealBrowserPage(this)
      .getByRole(ROLES[role], { name: interpolate(name, this.values), exact: true })
      .click({ timeout: WAIT_MS });
  },
);

When(
  "the user pastes into {string} in the real browser:",
  STEP,
  async function (this: PlatformWorld, label: string, text: string) {
    const page = currentRealBrowserPage(this);
    await page.getByRole("textbox", { name: label }).focus({ timeout: WAIT_MS });
    // Like a paste, the text arrives at once, and a one-line input drops its line breaks.
    await page.keyboard.insertText(interpolate(text, this.values));
  },
);

When(
  "the user submits the open dialog with {string} in the real browser",
  STEP,
  async function (this: PlatformWorld, name: string) {
    await currentRealBrowserPage(this)
      .getByRole("dialog")
      .getByRole("button", { name, exact: true })
      .click({ timeout: WAIT_MS });
  },
);

When(
  "the user fills in {string} with {string} in the real browser",
  STEP,
  async function (this: PlatformWorld, label: string, text: string) {
    await currentRealBrowserPage(this)
      .getByRole("textbox", { name: label })
      .fill(interpolate(text, this.values), { timeout: WAIT_MS });
  },
);

When(
  "the user chooses {string} in the real browser",
  STEP,
  async function (this: PlatformWorld, name: string) {
    await currentRealBrowserPage(this).getByRole("radio", { name }).click({ timeout: WAIT_MS });
  },
);

When(
  "the user chooses the option {string} of {string} in the real browser",
  STEP,
  async function (this: PlatformWorld, option: string, label: string) {
    const page = currentRealBrowserPage(this);
    await page.getByRole("combobox", { name: label }).click({ timeout: WAIT_MS });
    await page.getByRole("option", { name: option }).click({ timeout: WAIT_MS });
  },
);

Then("the real browser shows {string}", STEP, async function (this: PlatformWorld, text: string) {
  await currentRealBrowserPage(this)
    .getByText(interpolate(text, this.values))
    .first()
    .waitFor({ timeout: WAIT_MS });
});

Then("the real browser does not show {string}", async function (this: PlatformWorld, text: string) {
  equal(await currentRealBrowserPage(this).getByText(interpolate(text, this.values)).count(), 0);
});

Then("the real browser shows exactly the lines:", STEP, async function (this: PlatformWorld, text: string) {
  const expected = interpolate(text, this.values);
  const [firstLine = ""] = expected.split("\n");
  const block = currentRealBrowserPage(this).locator("pre", { hasText: firstLine });
  equal(await block.textContent({ timeout: WAIT_MS }), expected);
});
