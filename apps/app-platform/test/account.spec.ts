import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** The user's account, a dialog above whichever page the user is on (`?account=…`). */

const account = (page: Page): Locator => page.getByRole("dialog", { name: "Account" });

/** Opens an entry of the user's menu in the top bar. */
async function openFromMenu(page: Page, entry: string): Promise<void> {
  await page.getByRole("button", { name: /^Account of/u }).click();
  await page.getByRole("menuitem", { name: entry }).click();
}

/** Where the console's router is, with its search. */
const addressOf = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const { router } = Reflect.get(window, "storyHost") as {
      router: { state: { location: { href: string } } };
    };
    return router.state.location.href;
  });

/** Goes back in the history of the console. */
const goBack = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const { router } = Reflect.get(window, "storyHost") as { router: { history: { back(): void } } };
    router.history.back();
  });

/** Opens an address in the console. */
const goTo = (page: Page, href: string): Promise<void> =>
  page.evaluate((target) => {
    const { router } = Reflect.get(window, "storyHost") as {
      router: { history: { push(path: string): void } };
    };
    router.history.push(target);
  }, href);

test("the user's menu opens the area it names above the page, with the focus in its content", async ({
  page,
}) => {
  await openStory(page, "routes-users--users");
  // With the keyboard, whose focus has to come back.
  await page.getByRole("button", { name: /^Account of/u }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("menuitem", { name: "My Applications" }).press("Enter");
  await expect(account(page).getByRole("heading", { level: 2, name: "My Applications" })).toBeVisible();
  await expect(account(page).getByRole("region", { name: "My Applications" })).toBeFocused();
  expect(await addressOf(page)).toBe("/organization/users?account=applications");
  await expectSettledAccessible(page);

  await page.keyboard.press("Escape");
  await expect(account(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Account of/u })).toBeFocused();
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  expect(await addressOf(page)).toBe("/organization/users");
});

test("going back closes the account, however often the area changed", async ({ page }) => {
  await openStory(page, "routes-users--users");
  await openFromMenu(page, "Profile");
  const navigation = account(page).getByRole("navigation", { name: "Account" });
  await navigation.getByRole("button", { name: "My Applications" }).click();
  await expect(account(page).getByRole("table", { name: "My Applications" })).toBeVisible();
  await navigation.getByRole("button", { name: "Profile" }).click();
  await expect(account(page).getByRole("heading", { level: 2, name: "Profile", exact: true })).toBeVisible();

  await goBack(page);
  await expect(account(page)).toHaveCount(0);
  expect(await addressOf(page)).toBe("/organization/users");
});

test("the account leaves unsaved changes of the page behind it alone", async ({ page }) => {
  await openStory(page, "routes-organization-settings--organization-settings");
  const name = page.getByRole("textbox", { name: /Name/u });
  await name.fill("Kestrel Freight");
  await openFromMenu(page, "Profile");
  await expect(account(page)).toBeVisible();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(account(page)).toHaveCount(0);
  await expect(name).toHaveValue("Kestrel Freight");
});

test("an area that does not exist opens nothing, and the old addresses are gone", async ({ page }) => {
  await openStory(page, "routes-users--users");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await goTo(page, "/organization/teams?account=billing");
  await expect(page.getByRole("heading", { level: 1, name: "Teams" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await goTo(page, "/account/profile");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
});
