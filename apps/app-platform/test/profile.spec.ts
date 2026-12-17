import type { Page } from "playwright/test";
import { expect, expectAccessible, openStory, test } from "@fundusstack/storybook/playwright";

/** Checks the page once dialogs, the product switcher and theme colours finished moving; axe measures still frames. */
async function expectSettledAccessible(page: Page): Promise<void> {
  // Looping animations (spinners, pulses) never finish; only those that end are waited for. One that is
  // cancelled (a dialog replaced, a transition interrupted) rejects `finished` but has stopped too, and may
  // have been replaced by another: wait until none is left.
  await page.evaluate(async () => {
    const moving = () =>
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
        .filter((animation) => animation.playState === "running");
    for (let animations = moving(); animations.length > 0; animations = moving()) {
      await Promise.allSettled(animations.map((animation) => animation.finished));
    }
  });
  await expectAccessible(page);
}

test("a member sets up an authenticator app voluntarily and saves its recovery codes", async ({ page }) => {
  await openStory(page, "routes--profile-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
  await expect(page.getByText("No authenticator app yet.", { exact: false })).toBeVisible();
  await expectSettledAccessible(page);

  await page.getByRole("button", { name: "Add authenticator app" }).click();
  const dialog = page.getByRole("dialog", { name: "Add an authenticator app" });
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByText("Enter a name.")).toBeVisible();
  await dialog.getByRole("textbox", { name: "Name" }).fill("Personal phone");
  await dialog.getByRole("button", { name: "Continue" }).click();

  await expect(dialog.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await expect(dialog.getByText("JBSW Y3DP EHPK 3PXP")).toBeVisible();
  await expectSettledAccessible(page);
  const code = dialog.getByRole("textbox", { name: "Code from the app" });
  await code.fill("000000");
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog.getByText("That code is not right.", { exact: false })).toBeVisible();
  await code.fill("123456");
  await dialog.getByRole("button", { name: "Confirm" }).click();

  const codes = page.getByRole("dialog", { name: "Save your recovery codes" });
  await expect(codes.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
  await expect(codes.getByRole("button", { name: "Done" })).toBeDisabled();
  await codes.getByRole("checkbox", { name: "I have saved these codes" }).check();
  await codes.getByRole("button", { name: "Done" }).click();
  await expect(codes).toBeHidden();

  const apps = page.getByRole("table", { name: "Authenticator apps" });
  await expect(apps.getByRole("row", { name: /Personal phone.*Active/u })).toBeVisible();
  // The codes are gone with the dialog.
  await expect(page.getByText("story-00-code")).toHaveCount(0);
});

test("leaving the setup before the first code removes the app that is not confirmed", async ({ page }) => {
  await openStory(page, "routes--profile-as-member");
  await page.getByRole("button", { name: "Add authenticator app" }).click();
  const dialog = page.getByRole("dialog", { name: "Add an authenticator app" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Tablet");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("No authenticator app yet.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add authenticator app" })).toBeEnabled();
});

test("new recovery codes ask for a new proof of identity and are shown once", async ({ page }) => {
  await openStory(page, "routes--profile");
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
  await page.getByRole("button", { name: "New recovery codes for Work phone" }).click();
  await page
    .getByRole("alertdialog", { name: "Create new recovery codes for Work phone?" })
    .getByRole("button", { name: "Create codes" })
    .click();

  const stepUp = page.getByRole("dialog", { name: "Confirm it is you" });
  await expect(stepUp).toBeVisible();
  await expectSettledAccessible(page);
  await stepUp.getByRole("textbox", { name: "Code from the app" }).fill("000000");
  await stepUp.getByRole("button", { name: "Confirm" }).click();
  await expect(stepUp.getByText("That code is not right.", { exact: false })).toBeVisible();
  await stepUp.getByRole("button", { name: "Use a recovery code instead" }).click();
  await stepUp.getByRole("textbox", { name: "Recovery code" }).fill("story-03-code");
  await stepUp.getByRole("button", { name: "Confirm" }).click();
  await expect(stepUp).toBeHidden();

  const codes = page.getByRole("dialog", { name: "Save your recovery codes" });
  await expect(codes.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
  await codes.getByRole("checkbox", { name: "I have saved these codes" }).check();
  await codes.getByRole("button", { name: "Done" }).click();
  await expect(codes).toBeHidden();
});

test("a new language and theme apply at once, to the console and the modules, without a reload", async ({
  page,
}) => {
  await openStory(page, "routes--profile");
  await expect(page.getByRole("heading", { level: 1, name: "Profile" })).toBeVisible();
  const frame = page.locator("html");
  // A reload would lose this.
  await page.evaluate(() => Object.assign(window, { profileTestMarker: true }));

  await page.getByRole("radio", { name: "Deutsch" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Profil" })).toBeVisible();
  await expect(frame).toHaveAttribute("lang", "de");
  await expect(page.getByRole("radio", { name: "Deutsch" })).toBeChecked();

  await page.getByRole("radio", { name: "Dunkel" }).click();
  await expect(frame).toHaveAttribute("data-theme", "dark");
  await expectSettledAccessible(page);

  // The sample module `notes` speaks the new language on the overview.
  await page.getByRole("link", { name: "Übersicht" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Willkommen, Ada" })).toBeVisible();
  await expect(page.getByText("Neueste Notizen")).toBeVisible();
  expect(await page.evaluate(() => "profileTestMarker" in window)).toBe(true);
});
