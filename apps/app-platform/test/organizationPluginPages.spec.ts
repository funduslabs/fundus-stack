import { SDK_VERSION } from "@fundusstack/module-sdk/host";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The pages of the module `x-help` of `sampleModules.tsx` among the organization's pages. */

const STORY = "routes-organization-plugin-page";

test("the pages of a module are listed under Platform, one of them with its count", async ({ page }) => {
  await openStory(page, `${STORY}--organization-plugin-page`);
  const sidebar = page.getByRole("navigation", { name: "Main" });
  await expect(sidebar.getByRole("list", { name: "Platform" }).getByRole("link")).toHaveText([
    "Inventory4",
    "Support",
  ]);
  await expect(sidebar.locator('a[aria-current="page"]')).toHaveText(["Support"]);
  await sidebar.getByRole("link", { name: "Inventory" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Inventory" })).toBeVisible();
  await expect(sidebar.locator('a[aria-current="page"]')).toHaveText(["Inventory4"]);
});

test("the organization menu and the command menu open them too", async ({ page }) => {
  await openStory(page, `${STORY}--organization-plugin-page`);
  await page.getByRole("button", { name: /, organization$/u }).click();
  await expect(page.getByRole("menuitem", { name: "Inventory" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("Inventory");
  await page.getByRole("option", { name: /^Inventory/u }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Inventory" })).toBeVisible();
});

test("a page gets the version of the platform and the modules that did not load", async ({ page }) => {
  await openStory(page, `${STORY}--organization-plugin-page`);
  await expect(page.getByText(`Platform ${SDK_VERSION}`)).toBeVisible();
  await expect(page.getByText("Not loaded: legacy")).toBeVisible();
});

test("they speak the language of the console", async ({ page }) => {
  await openStory(page, `${STORY}--organization-plugin-page-in-german`);
  await expect(page.getByRole("link", { name: "Hilfe" })).toBeVisible();
});

test("without a page for help, the address of the organization names no contact", async ({ page }) => {
  await openStory(page, "routes-organization-settings--organization-settings");
  await page.getByRole("button", { name: "More Information" }).click();
  await expect(
    page.getByText("Only the operator of this installation can change the address."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Contact Us" })).toHaveCount(0);
});

test("with a page for help, the address of the organization leads there", async ({ page }) => {
  await openStory(page, "routes-organization-settings--with-page-for-help");
  await page.getByRole("button", { name: "More Information" }).click();
  await page.getByRole("link", { name: "Contact Us" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Support" })).toBeVisible();
});
