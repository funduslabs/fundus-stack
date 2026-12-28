import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** The bar that saves the changes of a page, and the question before a page with changes is left. */

const SETTINGS = "routes-organization-settings--organization-settings";

const name = (page: Page): Locator => page.getByRole("textbox", { name: /Name/u });
const save = (page: Page): Locator =>
  page.locator("[data-slot=save-bar]").getByRole("button", { name: "Save Changes" });
const question = (page: Page): Locator => page.getByRole("alertdialog", { name: "Save Your Changes?" });
const title = (page: Page, text: string): Locator => page.getByRole("heading", { level: 1, name: text });

/** Changes the organisation's name, then follows the link to the teams. */
async function changeAndLeave(page: Page, value = "Kestrel Freight"): Promise<void> {
  await openStory(page, SETTINGS);
  await name(page).fill(value);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Teams" }).click();
  await expect(question(page)).toBeVisible();
}

test("the bar is there while something is unsaved, and discards it", async ({ page }) => {
  await openStory(page, SETTINGS);
  await expect(name(page)).toHaveValue("Kestrel Logistics");
  await expect(save(page)).toHaveCount(0);
  await name(page).fill("Kestrel Freight");
  await expect(save(page)).toBeVisible();
  await expect(page.getByRole("status").getByText("You have unsaved changes.")).toBeVisible();
  await expectSettledAccessible(page);

  await page.getByRole("button", { name: "Discard" }).click();
  await expect(name(page)).toHaveValue("Kestrel Logistics");
  await expect(save(page)).toHaveCount(0);
});

test("the bar cannot save an empty name, and goes when the change is undone by hand", async ({ page }) => {
  await openStory(page, SETTINGS);
  await name(page).fill("");
  await expect(save(page)).toBeDisabled();
  await name(page).fill("Kestrel Logistics");
  await expect(save(page)).toHaveCount(0);
});

test("the bar goes after a save, and the page can be left without a question", async ({ page }) => {
  await openStory(page, SETTINGS);
  await name(page).fill("Kestrel Freight");
  await save(page).click();
  await expect(page.getByText("Settings saved", { exact: true })).toBeVisible();
  await expect(save(page)).toHaveCount(0);
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Teams" }).click();
  await expect(title(page, "Teams")).toBeVisible();
});

test("leaving with changes asks, and staying keeps them", async ({ page }) => {
  await changeAndLeave(page);
  await expectSettledAccessible(page);
  await question(page).getByRole("button", { name: "Keep Editing" }).click();
  await expect(question(page)).toBeHidden();
  await expect(title(page, "Organization Settings")).toBeVisible();
  await expect(name(page)).toHaveValue("Kestrel Freight");
});

test("leaving with changes can discard them", async ({ page }) => {
  await changeAndLeave(page);
  await question(page).getByRole("button", { name: "Discard" }).click();
  await expect(title(page, "Teams")).toBeVisible();
  await expect(question(page)).toBeHidden();
});

test("leaving with changes can save them first", async ({ page }) => {
  await changeAndLeave(page);
  await question(page).getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Settings saved", { exact: true })).toBeVisible();
  await expect(title(page, "Teams")).toBeVisible();
});

test("leaving with changes that cannot be saved offers no save", async ({ page }) => {
  await changeAndLeave(page, "");
  await expect(question(page).getByRole("button", { name: "Save Changes" })).toBeDisabled();
});

test("a refused save keeps the user on the page, with the reason", async ({ page }) => {
  await openStory(page, SETTINGS);
  await page.getByRole("switch", { name: /Enforce single sign-on/u }).click();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Teams" }).click();
  await question(page).getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText(/needs at least one active emergency account/u)).toBeVisible();
  await expect(question(page)).toBeHidden();
  await expect(title(page, "Organization Settings")).toBeVisible();
});

test("a deleted role is left without a question about its changes", async ({ page }) => {
  await openStory(page, "routes-role--role");
  await page.getByRole("checkbox", { name: /Manage teams/u }).click();
  await expect(save(page)).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Delete “Auditor”?" });
  await confirm.getByRole("textbox").fill("Auditor");
  await confirm.getByRole("button", { name: "Delete" }).click();
  await expect(title(page, "Roles")).toBeVisible();
  await expect(question(page)).toHaveCount(0);
});
