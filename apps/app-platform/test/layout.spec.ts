import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";

/** The product switcher's name: the selected area's name, then what the button does. */
const SWITCH_PRODUCT = /, switch product$/u;
const ORGANIZATION = "Kestrel Logistics, organization";

const sidebar = (page: Page): Locator => page.getByRole("navigation", { name: "Main" });
const switcher = (page: Page): Locator =>
  page.getByRole("banner").getByRole("button", { name: SWITCH_PRODUCT });

/** Opens a menu of the top bar by its button's name; the menu has the same name. */
async function openMenu(page: Page, name: string | RegExp): Promise<Locator> {
  await page.getByRole("banner").getByRole("button", { name }).click();
  const menu = page.getByRole("menu", { name });
  await expect(menu).toBeVisible();
  return menu;
}

test("the top bar has an organization menu with the organization's pages and a product switcher with the products", async ({
  page,
}) => {
  await openStory(page, "routes-home--home");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  await expect(sidebar(page).getByRole("link")).toHaveText([
    "Overview",
    "Notebooks",
    "Shared with me",
    "Templates",
    "Servers",
    "Connections",
    "Policies",
    "Audit log",
    "Sources",
    "Syncs",
  ]);
  await expect(switcher(page)).toHaveText("All Products");
  await expect((await openMenu(page, ORGANIZATION)).getByRole("menuitem")).toHaveText([
    "Users",
    "Teams",
    "Service Accounts",
    "Roles",
    "Permissions",
    "Secrets",
    "Secret Sources",
    "Applications",
    "Modules and Services",
    "Webhooks",
    "Organization Settings",
    "Product Settings",
    "Identity Providers",
  ]);
  await page.keyboard.press("Escape");
  await expect((await openMenu(page, SWITCH_PRODUCT)).getByRole("menuitem")).toHaveText([
    "All Products",
    "Connector",
    "Gateway",
    "Notes",
  ]);
});

test("the top bar keeps 'All products' when a link opens a product's page", async ({ page }) => {
  await openStory(page, "routes-home--home");
  await sidebar(page).getByRole("link", { name: "Templates" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Templates" })).toBeVisible();
  await expect(sidebar(page).getByRole("link", { name: "Servers" })).toBeVisible();
  // Only the page itself is current, not "Notebooks" at /notes, whose path lies above it.
  await expect(sidebar(page).locator('a[aria-current="page"]')).toHaveText(["Templates"]);
  await expect(switcher(page)).toHaveText("All Products");
});

test("an unavailable module's page has no sidebar, and the switcher names the module without listing it", async ({
  page,
}) => {
  await openStory(page, "routes-module-status--unavailable-module");
  await expect(page.getByRole("heading", { level: 1, name: "Legacy is unavailable" })).toBeVisible();
  await expect(sidebar(page)).toHaveCount(0);
  await expect(switcher(page)).toHaveText("Legacy");
  await expect((await openMenu(page, SWITCH_PRODUCT)).getByRole("menuitem")).toHaveText([
    "All Products",
    "Connector",
    "Gateway",
    "Notes",
  ]);
});

test("the organization menu offers a member only the pages they may see", async ({ page }) => {
  await openStory(page, "routes-home--home-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Bob" })).toBeVisible();
  await expect((await openMenu(page, ORGANIZATION)).getByRole("menuitem")).toHaveText([
    "Users",
    "Teams",
    "Secrets",
  ]);
});

test("inside the organization the sidebar has a way back and only the organization's pages, and the switcher names it", async ({
  page,
}) => {
  await openStory(page, "routes-organization-settings--organization-settings");
  await expect(page.getByRole("heading", { level: 1, name: "Organization Settings" })).toBeVisible();
  await expect(sidebar(page).getByRole("link")).toHaveText([
    "Back to the Overview",
    // With how many there are.
    "Users51",
    "Teams13",
    "Service Accounts8",
    "Roles12",
    "Permissions",
    "Secrets",
    "Secret Sources",
    "Applications",
    "Modules and Services",
    "Webhooks",
    "Organization Settings",
    // Its sections, open while the page is.
    "General",
    "Custom Logo",
    "Sign-in",
    "Product Settings",
    "Identity Providers",
  ]);
  await expect(switcher(page)).toHaveText("Organization");
  const sections = await sidebar(page)
    .getByRole("list")
    .evaluateAll((lists) =>
      lists.flatMap((list) => {
        const id = list.getAttribute("aria-labelledby");
        return id === null ? [] : [document.getElementById(id)?.textContent];
      }),
    );
  expect(sections).toEqual(["Directory", "Access", "Secrets", "Integrations", "Settings"]);
});

test("the organization leads back to the product the user came from", async ({ page }) => {
  await openStory(page, "routes-home--home");
  await sidebar(page).getByRole("link", { name: "Overview" }).click();
  await (await openMenu(page, SWITCH_PRODUCT)).getByRole("menuitem", { name: "Notes" }).click();
  await expect(sidebar(page).getByRole("link")).toHaveText(["Notebooks", "Shared with me", "Templates"]);
  await (await openMenu(page, ORGANIZATION)).getByRole("menuitem", { name: "Teams" }).click();
  await expect(page.getByRole("link", { name: "Back to Notes" })).toHaveAttribute("href", "/notes/notebooks");
});

test("every page leads to the documentation, in a new tab", async ({ page }) => {
  for (const story of ["routes-home--home-as-member", "routes-users--users"]) {
    await openStory(page, story);
    const link = page.getByRole("link", { name: "Documentation" });
    await expect(link).toHaveAttribute("href", "https://funduslabs.com/docs");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/u);
  }
});
