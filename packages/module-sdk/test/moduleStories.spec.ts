import { expect, openStory, test, updateStoryArgs } from "@fundusstack/module-sdk/playwright";

test.describe("PlatformProvider", () => {
  test("gives the components of a module their platform object", async ({ page }) => {
    await openStory(page, "host-platformprovider--default");
    await expect(page.getByText("Test User of Acme in x-notes")).toBeVisible();
  });
});

test.describe("ModuleRouteStory", () => {
  test("renders a page of a module configuration below /<slug>", async ({ page }) => {
    await openStory(page, "testing-moduleroutestory--approvals");
    await expect(page.getByRole("heading", { name: "Approvals" })).toBeVisible();
  });
});

test.describe("PluginStory", () => {
  test("renders one plugin for an extension point of another owner, while it is enabled", async ({
    page,
  }) => {
    await openStory(page, "testing-pluginstory--plugin-of-another-owner");
    await expect(page.getByText("Costs of srv_1 by x-costs")).toBeVisible();
    await updateStoryArgs(page, { permissions: [] });
    await expect(page.getByText("Costs of srv_1 by x-costs")).toHaveCount(0);
  });

  test("renders the plugin of the index among the module's plugins of the extension point", async ({
    page,
  }) => {
    await openStory(page, "testing-pluginstory--second-plugin");
    await expect(page.getByText("Costs of srv_2")).toBeVisible();
    await expect(page.getByText("Usage of srv_2")).toHaveCount(0);
  });
});

test.describe("useRequestedAction", () => {
  test("answers the requested action once and removes it from the address", async ({ page }) => {
    await openStory(page, "hooks-userequestedaction--action-requested");
    await expect(page.getByText("created 1, archived 0")).toBeVisible();
    await expect(page.getByText("Address: ?tab=shared")).toBeVisible();
    await expect(page.getByText("History entries: 1")).toBeVisible();
  });

  test("does nothing for another action", async ({ page }) => {
    await openStory(page, "hooks-userequestedaction--other-action");
    await expect(page.getByText("created 0, archived 0")).toBeVisible();
    await expect(page.getByText("Address: ?action=delete")).toBeVisible();
  });
});
