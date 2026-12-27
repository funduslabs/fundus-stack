import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `DevHost.stories.tsx`. */
const story = (name: string) => `testing-devhost--${name}`;

test.describe("DevHost", () => {
  test("checks the module as the host does: without its permission the module is off", async ({ page }) => {
    await openStory(page, story("default"));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Development host: mcp-gateway 1.4.0");
    await expect(page.getByRole("navigation", { name: "Navigation" }).getByRole("link")).toHaveText(["Home"]);
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("shows the module's navigation and pages with the permissions the developer applies", async ({
    page,
  }) => {
    await openStory(page, story("default"));
    await page.getByLabel("Permissions").fill("mcp-gateway.use mcp-gateway.approve_servers");
    await page.getByRole("button", { name: "Apply Permissions" }).click();
    const navigation = page.getByRole("navigation", { name: "Navigation" });
    await expect(navigation.getByRole("link")).toHaveText(["Home", "Approvals"]);
    await navigation.getByRole("link", { name: "Approvals" }).click();
    await expect(page.getByRole("main").getByRole("heading", { name: "Approvals" })).toBeVisible();
  });

  test("switches the language and the theme of the page", async ({ page }) => {
    await openStory(page, story("default"));
    await page.getByLabel("Language").selectOption("de");
    await page.getByLabel("Design").selectOption("dark");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Entwicklungs-Host: mcp-gateway 1.4.0");
    await expect(page.getByRole("navigation", { name: "Navigation" }).getByRole("link")).toHaveText([
      "Start",
    ]);
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("shows why a defective module is off", async ({ page }) => {
    await openStory(page, story("defective-module"));
    await expect(page.getByRole("alert")).toHaveText(
      /^mcp-gateway is defective: the platform \S+ is not in the range \^0\.1/u,
    );
    await expect(page.getByRole("navigation", { name: "Navigation" }).getByRole("link")).toHaveText(["Home"]);
  });

  test("shows why a module could not be loaded", async ({ page }) => {
    await openStory(page, story("unavailable-module"));
    await expect(page.getByRole("alert")).toHaveText(
      "mcp-gateway could not be loaded: Error: the remote does not answer",
    );
  });
});
