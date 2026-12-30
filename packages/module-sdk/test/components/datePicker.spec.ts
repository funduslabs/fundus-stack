import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

test.describe("DatePicker", () => {
  test("shows the chosen day, picks another one and gives the focus back", async ({ page }) => {
    await openStory(page, "forms-datepicker--default");
    const button = page.getByRole("button", { name: "Expires on" });
    await expect(button).toHaveText("Jan 31, 2027");
    await button.click();
    const calendar = page.getByRole("dialog", { name: "Calendar" });
    await expect(calendar).toBeVisible();
    await expectAccessible(page, { scope: "component" });
    await calendar.getByRole("button", { name: /January 12, 2027/u }).click();
    await expect(calendar).toHaveCount(0);
    await expect(button).toHaveText("Jan 12, 2027");
    await expect(button).toBeFocused();
  });

  test("starts on the chosen day and moves with the arrow keys", async ({ page }) => {
    await openStory(page, "forms-datepicker--default");
    const button = page.getByRole("button", { name: "Expires on" });
    await button.press("Enter");
    await expect(page.getByRole("button", { name: /January 31, 2027/u })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(button).toHaveText("Jan 30, 2027");
  });

  test("can be cleared, and an empty one has nothing to clear", async ({ page }) => {
    await openStory(page, "forms-datepicker--default");
    const button = page.getByRole("button", { name: "Expires on" });
    await button.click();
    await page.getByRole("button", { name: /Clear|Remove/u }).click();
    await expect(button).toHaveText(/pick|select|choose/iu);
    await button.click();
    await expect(page.getByRole("dialog", { name: "Calendar" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Clear|Remove/u })).toHaveCount(0);
  });

  test("offers no day before the first one", async ({ page }) => {
    await openStory(page, "forms-datepicker--with-first-day");
    await page.getByRole("button", { name: "Expires on" }).click();
    await expect(page.getByRole("button", { name: /January 14, 2027/u })).toBeDisabled();
    await expect(page.getByRole("button", { name: /January 15, 2027/u })).toBeEnabled();
  });

  test("cannot be opened while disabled", async ({ page }) => {
    await openStory(page, "forms-datepicker--disabled");
    await expect(page.getByRole("button", { name: "Expires on" })).toBeDisabled();
  });
});
