import { expect, openStory, test, updateStoryArgs } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `TestPlatformProvider.stories.tsx`. */
const story = (name: string) => `testing-testplatformprovider--${name}`;

test.describe("TestPlatformProvider", () => {
  test("gives components the platform created from its props", async ({ page }) => {
    await openStory(page, story("from-props"));
    await expect(page.getByText("Hallo Test User (dark) (approver)")).toBeVisible();
  });

  test("shows the new language and theme without a reload", async ({ page }) => {
    await openStory(page, story("changing-preferences"));
    await expect(page.getByText("Hello Test User (light)")).toBeVisible();
    await updateStoryArgs(page, { language: "de" });
    await expect(page.getByText("Hallo Test User (light)")).toBeVisible();
    await updateStoryArgs(page, { theme: "dark" });
    await expect(page.getByText("Hallo Test User (dark)")).toBeVisible();
  });

  test("runs isEnabled again and renders anew when the permissions change", async ({ page }) => {
    await openStory(page, story("changing-permissions"));
    const navigation = page.getByRole("list", { name: "Navigation" }).getByRole("listitem");
    await expect(navigation).toHaveCount(0);
    await expect(page.getByText("may not approve")).toBeVisible();

    await updateStoryArgs(page, { permissions: ["mcp-gateway.use", "mcp-gateway.approve_servers"] });
    await expect(navigation).toHaveText(["Approvals"]);
    await expect(page.getByText("may approve", { exact: true })).toBeVisible();

    await updateStoryArgs(page, { permissions: ["mcp-gateway.approve_servers"] });
    await expect(navigation).toHaveCount(0);
  });

  test("delivers events in both directions: the test publishes and emits, the module publishes", async ({
    page,
  }) => {
    await openStory(page, story("both-directions"));
    /** What the test platform recorded under `term`. */
    const recorded = (term: string) => page.locator(`dt:text-is("${term}") + dd`);

    // To the module: a browser event to its listener, which fetches, and a server event to its component.
    await page.getByRole("button", { name: "Publish handoff.opened" }).click();
    await expect(recorded("Shown handoffs")).toHaveText('hnd_7 by mcp-gateway: {"data":["srv_1"]}');
    await page.getByRole("button", { name: "Emit platform.user.deleted" }).click();
    await expect(page.getByRole("status", { name: "Deleted users" })).toHaveText("usr_9");

    // From the module: the test observes what it published and requested.
    await page.getByRole("button", { name: "open", exact: true }).click();
    await expect(recorded("Published")).toHaveText(
      "handoff: handoff.opened; mcp-gateway: handoff.open_requested",
    );
    await expect(recorded("Requests")).toHaveText("/api/mcp-gateway/v1/servers");
  });
});
