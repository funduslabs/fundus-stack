import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

test("the second question waits until the first one is closed", async ({ page }) => {
  await openStory(page, "questions-questionqueueprovider--default");
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await expect(page.getByRole("dialog", { name: "The first question" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "The second question" })).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
