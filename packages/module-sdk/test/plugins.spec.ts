import { expect, openStory, test, updateStoryArgs } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `PluginRegistryProvider.stories.tsx`. */
const story = (name: string) => `host-pluginregistryprovider--${name}`;

test.describe("usePlugin", () => {
  test("renders component plugins in a loading state, an error boundary and the platform context of their module", async ({
    page,
  }) => {
    await openStory(page, story("loading-and-failed-plugins"));
    const widget = (key: string) => page.getByRole("region", { name: key, exact: true });
    await expect(page.getByText("Widget of x-crash")).toHaveCount(2);
    await expect(widget("notes:0").locator("[data-plugin-state=loading]")).toHaveCount(1);
    for (const key of ["x-broken:0", "x-broken:1", "x-broken:2"])
      await expect(widget(key).locator("[data-plugin-state=failed]")).toHaveCount(1);

    await page.getByRole("button", { name: "Finish loading notes" }).click();
    await expect(widget("notes:0")).toHaveText("Widget of notes");
    await expect(page.getByRole("region").locator("p")).toHaveCount(4);
  });

  test("uses the fallbacks of the host", async ({ page }) => {
    await openStory(page, story("host-fallbacks"));
    await expect(page.getByText("Failed", { exact: true })).toBeVisible();
  });

  test("renders the plugins of other modules for an extension point of the example configuration", async ({
    page,
  }) => {
    await openStory(page, story("plugins-of-other-modules"));
    await expect(page.getByRole("region", { name: "Costs" })).toHaveText("Costs of srv_1 by x-costs");
  });

  test("returns the value of a value plugin and updates when the plugins change", async ({ page }) => {
    await openStory(page, story("value-plugin-of-a-permission"));
    await expect(page.getByText("No formatter")).toBeVisible();
    await updateStoryArgs(page, { permissions: ["x-upper.use"] });
    await expect(page.getByText("Module x-upper: NOTE")).toBeVisible();
  });
});
