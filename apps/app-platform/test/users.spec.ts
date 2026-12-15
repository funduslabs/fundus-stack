import { expect, expectAccessible, openStory, test } from "@fundusstack/storybook/playwright";

test("the users page and the top bar of the signed-in shell are accessible", async ({ page }) => {
  await openStory(page, "routes--users");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await expectAccessible(page);
});
