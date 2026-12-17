import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `PlatformRuntimeProvider.stories.tsx`. */
const story = (name: string) => `host-platformruntimeprovider--${name}`;

test.describe("the events of the vault note Module SDK", () => {
  test("an accepted event: anyone publishes it, every receiver in the tab gets it", async ({ page }) => {
    await openStory(page, story("another-module"));
    await page.getByRole("button", { name: "request", exact: true }).click();
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveText([
      "requested:hnd_1",
    ]);
    await expect(page.getByRole("status", { name: "Results" })).toHaveText("ok");
  });

  test("an emitted event: its owner publishes it, every receiver in the tab gets it", async ({ page }) => {
    await openStory(page, story("owner-of-the-event"));
    await page.getByRole("button", { name: "emit", exact: true }).click();
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveText([
      "opened:hnd_1",
    ]);
    await expect(page.getByRole("status", { name: "Results" })).toHaveText("ok");
  });

  test("refuses an emitted event of another module: nobody receives it", async ({ page }) => {
    await openStory(page, story("another-module"));
    await page.getByRole("button", { name: "emit", exact: true }).click();
    await expect(page.getByRole("status", { name: "Results" })).toHaveText("forbidden");
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveCount(0);
  });

  test("delivers a server event of the tenant from the realtime channel, and none of another tenant", async ({
    page,
  }) => {
    await openStory(page, story("another-module"));
    await page.getByRole("button", { name: "Emit platform.user.deleted", exact: true }).click();
    await page.getByRole("button", { name: "Emit platform.user.deleted of another tenant" }).click();
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveText([
      "deleted:usr_9@ten_test",
    ]);
  });

  test("has no replay: a receiver mounted later gets nothing, an unmounted one nothing more", async ({
    page,
  }) => {
    await openStory(page, story("another-module"));
    const publish = page.getByRole("button", { name: "Publish handoff.opened as handoff" });
    await page.getByRole("button", { name: "Unmount the receiver" }).click();
    await publish.click();
    await page.getByRole("button", { name: "Mount the receiver" }).click();
    await publish.click();
    await page.getByRole("button", { name: "Unmount the receiver" }).click();
    await publish.click();
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveText([
      "opened:hnd_2",
    ]);
  });

  test("keeps a failing handler from affecting anybody else", async ({ page }) => {
    await openStory(page, story("failing-handler"));
    await page.getByRole("button", { name: "Publish handoff.opened as handoff" }).click();
    await expect(page.getByRole("list", { name: "Received" }).getByRole("listitem")).toHaveText([
      "opened:hnd_1",
    ]);
    await expect(page.getByRole("list", { name: "Errors" }).getByRole("listitem")).toHaveText([
      "Error: boom",
    ]);
  });
});
