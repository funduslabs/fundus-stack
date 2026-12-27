import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";

/** The help: with the module `x-support` of `sampleModules.tsx`, with a contact link and without any. */

const dialogOf = (page: Page): Locator => page.getByRole("dialog", { name: "Support" });

/** The address of the console, with its query. */
const addressOf = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const host = Reflect.get(window, "storyHost") as { router: { state: { location: { href: string } } } };
    return host.router.state.location.href;
  });

/** Opens the user menu of Ada. */
async function openUserMenu(page: Page): Promise<void> {
  await page.getByRole("button", { name: /^Account of Ada/u }).click();
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeVisible();
}

test("the page has what the address says", async ({ page }) => {
  await openStory(page, "routes-support--support");
  await expect(page.getByRole("heading", { level: 1, name: "Support" })).toBeVisible();
  await expect(page.getByLabel("Subject")).toHaveValue("Import failed");
  await expect(page.getByLabel("Message")).toHaveValue("Import 42 stopped.");
  await expect(page.getByText("Shown as page, opened on its own page, not loaded: legacy")).toBeVisible();
});

test("an address opens the dialog above its page once, with its texts", async ({ page }) => {
  await openStory(page, "routes-support--dialog-of-an-address");
  await expect(dialogOf(page).getByLabel("Subject")).toHaveValue("Import failed");
  await expect(dialogOf(page).getByLabel("Message")).toHaveValue("Import 42 stopped.");
  await expect(dialogOf(page)).toContainText("Shown as dialog, opened on /organization/users");
  expect(await addressOf(page)).toBe("/organization/users");
  await dialogOf(page).getByRole("button", { name: "Send" }).click();
  await expect(dialogOf(page)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
});

test("a click beside the dialog keeps what somebody wrote, and another page closes it", async ({ page }) => {
  await openStory(page, "routes-support--dialog-of-an-address");
  await dialogOf(page).getByLabel("Message").fill("My own words");
  await page.mouse.click(5, 5);
  await expect(dialogOf(page).getByLabel("Message")).toHaveValue("My own words");
  await page.evaluate(() => {
    const host = Reflect.get(window, "storyHost") as {
      router: { navigate: (to: { to: string }) => unknown };
    };
    void host.router.navigate({ to: "/organization/teams" });
  });
  await expect(page.getByRole("heading", { level: 1, name: "Teams" })).toBeVisible();
  await expect(dialogOf(page)).toHaveCount(0);
});

test("the user menu and the command menu open the dialog, and the keyboard gets back", async ({ page }) => {
  await openStory(page, "routes-organization-settings--with-support");
  const account = page.getByRole("button", { name: /^Account of Ada/u });
  await account.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Profile" })).toBeFocused();
  await page.keyboard.press("S");
  await expect(page.getByRole("menuitem", { name: "Support" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialogOf(page).getByLabel("Subject")).toHaveValue("");
  await page.keyboard.press("Escape");
  await expect(dialogOf(page)).toHaveCount(0);
  await expect(account).toBeFocused();
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("contact");
  await page.getByRole("option", { name: "Support" }).click();
  await expect(dialogOf(page)).toBeVisible();
});

test("a page asks for help with its own subject, and its link opens the page with it", async ({ page }) => {
  await openStory(page, "routes-organization-settings--with-support");
  await page.getByRole("button", { name: "More Information" }).click();
  const contact = page.getByRole("link", { name: "Contact Us" });
  await expect(contact).toHaveAttribute(
    "href",
    "/support?subject=Another%20address%20for%20our%20organization",
  );
  await contact.click();
  await expect(dialogOf(page).getByLabel("Subject")).toHaveValue("Another address for our organization");
});

test("with a contact link the menu is that link, and there is no page and no dialog", async ({ page }) => {
  await openStory(page, "routes-support--menu-with-mail");
  await openUserMenu(page);
  await expect(page.getByRole("menuitem", { name: "Support" })).toHaveAttribute(
    "href",
    "mailto:it-help@kestrel.example",
  );
  await openStory(page, "routes-support--page-with-link");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  await openStory(page, "routes-support--address-with-link");
  await expect.poll(() => addressOf(page)).toBe("/organization/users");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the menu opens the chat of the installation in a new tab, as it is", async ({ page, context }) => {
  await context.route("https://teams.example.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Chat</title>" }),
  );
  await openStory(page, "routes-support--menu-with-chat");
  await openUserMenu(page);
  const [chat] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("menuitem", { name: "Support" }).click(),
  ]);
  await expect(chat).toHaveURL("https://teams.example.com/l/chat/0/0?users=it-help@kestrel.example");
  await expect(dialogOf(page)).toHaveCount(0);
});

test("without any help nothing offers it", async ({ page }) => {
  await openStory(page, "routes-support--address-without-support");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await expect.poll(() => addressOf(page)).toBe("/organization/users");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openUserMenu(page);
  await expect(page.getByRole("menuitem", { name: "Support" })).toHaveCount(0);
  await openStory(page, "routes-organization-settings--organization-settings");
  await page.getByRole("button", { name: "More Information" }).click();
  await expect(
    page.getByText("Only the operator of this installation can change the address."),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Contact Us" })).toHaveCount(0);
});

test("a module that does not load offers help with its name", async ({ page }) => {
  await openStory(page, "routes-module-status--unavailable-module-with-support");
  await expect(page.getByRole("link", { name: "Contact Support" })).toHaveAttribute(
    "href",
    "mailto:it-help@kestrel.example?subject=Legacy%20is%20unavailable",
  );
});
