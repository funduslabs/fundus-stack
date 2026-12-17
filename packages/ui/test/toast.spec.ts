import type { Page } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

// The preview renders one `Toaster` for every story, as an app does at its root.

/** The toasts on screen; their screen reader announcement is left out. */
const shown = (page: Page) => page.locator('[data-slot="toast"]');

test.describe("toast", () => {
  test("shows a toast with its description", async ({ page }) => {
    await openStory(page, "overlays-toast--variants");
    await page.getByRole("button", { name: "Default" }).click();
    await page.getByRole("button", { name: "Success" }).click();
    await expect(shown(page)).toHaveText([
      "Policy saved as draft",
      "Policy publishedIt applies to new requests now.",
    ]);
  });

  test("replaces the toast with the same id and dismisses it", async ({ page }) => {
    await openStory(page, "overlays-toast--replaced-by-id");
    await page.getByRole("button", { name: "Save" }).click();
    await page.getByRole("button", { name: "Fail" }).click();
    await expect(shown(page)).toHaveText(["Could not save"]);
    await page.getByRole("button", { name: "Dismiss" }).click();
    await expect(shown(page)).toHaveCount(0);
  });

  test("runs the action and closes the toast", async ({ page }) => {
    await openStory(page, "overlays-toast--variants");
    await page.getByRole("button", { name: "With action" }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(shown(page)).toHaveText(["Server enabled"]);
  });

  test("closes after its duration", async ({ page }) => {
    await page.clock.install();
    await openStory(page, "overlays-toast--variants");
    await page.getByRole("button", { name: "Info" }).click();
    await expect(shown(page)).toHaveCount(1);
    await page.clock.runFor(10_000);
    await expect(shown(page)).toHaveCount(0);
  });

  test("turns a loading toast into the outcome of its promise", async ({ page }) => {
    await openStory(page, "overlays-toast--variants");
    await page.getByRole("button", { name: "Failing promise" }).click();
    await expect(shown(page)).toHaveText(["Sync failed"]);
    await page.getByRole("button", { name: "Promise", exact: true }).click();
    await expect(shown(page).last()).toHaveText("Syncing members…");
    await expect(shown(page).last()).toHaveText("214 members synced");
  });
});
