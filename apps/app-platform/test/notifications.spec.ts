import type { Page } from "playwright/test";
import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

/** Adds a new notification to the story's platform; `announce` also sends it on the realtime channel. */
async function deliverNotification(page: Page, announce: boolean): Promise<void> {
  await page.evaluate(
    async (body) => {
      await fetch("/__story/notifications", { method: "POST", body: JSON.stringify(body) });
    },
    { announce },
  );
}

/** Waits until the console listens on the realtime channel, so an announcement is not sent before it. */
async function waitForChannel(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(async () => ((await (await fetch("/__story/channels")).json()) as { open: number }).open),
    )
    .toBeGreaterThan(0);
}

/** The page becomes visible again, as when the user comes back to its tab. */
async function showPageAgain(page: Page): Promise<void> {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true })));
}

test("a notification that arrives while the page is open shows at once", async ({ page }) => {
  await openStory(page, "routes-shell--notifications");
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expect(page.getByRole("button", { name: "Notifications, 3 unread" })).toBeVisible();
  await waitForChannel(page);

  await deliverNotification(page, true);

  await expect(page.getByRole("button", { name: "Notifications, 4 unread" })).toBeVisible();
  await expect(panel.getByRole("listitem").first()).toContainText("Linus shared “Release notes 1” with you");
});

test("a notification whose announcement was lost shows when the page becomes visible again", async ({
  page,
}) => {
  await openStory(page, "routes-home--home");
  const bell = page.getByRole("button", { name: /^Notifications/u });
  await expect(bell).toHaveAccessibleName("Notifications, 3 unread");
  await waitForChannel(page);

  await deliverNotification(page, false);
  await showPageAgain(page);

  await expect(bell).toHaveAccessibleName("Notifications, 4 unread");
  await bell.click();
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expect(panel.getByRole("listitem").first()).toContainText("Linus shared “Release notes 1” with you");
});

test("the list shows older notifications page by page", async ({ page }) => {
  await openStory(page, "routes-shell--notifications");
  const panel = page.getByRole("dialog", { name: "Notifications" });
  const items = panel.getByRole("list", { name: "Notifications" }).getByRole("listitem");
  await expect(items).toHaveCount(10);
  await expectAccessible(page);
  await panel.getByRole("button", { name: "Show older" }).click();
  await expect(items).toHaveCount(20);
  await panel.getByRole("button", { name: "Show older" }).click();
  await expect(items).toHaveCount(23);
  await expect(panel.getByRole("button", { name: "Show older" })).toHaveCount(0);
});

test("a notification is marked as read on its own or with all others", async ({ page }) => {
  await openStory(page, "routes-shell--notifications");
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await panel.getByRole("button", { name: "Mark “Sync of “CRM” failed” as read" }).click();
  await expect(page.getByRole("button", { name: "Notifications, 2 unread" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Mark “Sync of “CRM” failed” as read" })).toHaveCount(0);

  await panel.getByRole("button", { name: "Mark all as read" }).click();
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Mark all as read" })).toBeDisabled();
  await expect(panel.getByText("Unread:")).toHaveCount(0);
});

test("opening a notification goes to the page it is about and marks it as read", async ({ page }) => {
  await openStory(page, "routes-shell--notifications");
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await panel.getByRole("link", { name: "Server “GitHub” was approved", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Servers" })).toBeVisible();
  await expect(panel).toBeHidden();
  await expect(page.getByRole("button", { name: "Notifications, 2 unread" })).toBeVisible();
});

test("without notifications the panel says so", async ({ page }) => {
  await openStory(page, "routes-shell--notifications-empty");
  await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible();
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expect(panel.getByText("When something needs your attention, it shows up here.")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Mark all as read" })).toBeDisabled();
  await expectAccessible(page);
});

test("notifications that cannot be read can be tried again", async ({ page }) => {
  await openStory(page, "routes-shell--notifications-failing");
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expect(panel.getByRole("alert")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Try again" })).toBeVisible();
  await expectAccessible(page);
});

test("the notifications speak the user's language", async ({ page }) => {
  await openStory(page, "routes-shell--notifications-in-german");
  await expect(page.getByRole("button", { name: "Benachrichtigungen, 3 ungelesen" })).toBeVisible();
  const panel = page.getByRole("dialog", { name: "Benachrichtigungen" });
  await expect(panel.getByRole("button", { name: "Ältere anzeigen" })).toBeVisible();
});
