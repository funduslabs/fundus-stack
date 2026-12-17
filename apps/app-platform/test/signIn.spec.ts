import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

test("the sign-in page sends a code to the email address entered", async ({ page }) => {
  await openStory(page, "routes--sign-in");
  await expect(page.getByRole("heading", { level: 1, name: "Sign in to Fundus" })).toBeVisible();
  await expectAccessible(page);

  await page.getByLabel("Email").fill("ada@kestrel.example");
  await page.getByRole("button", { name: "Continue with email" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Check your email" })).toBeVisible();
  await expect(page.getByText("If ada@kestrel.example can sign in here")).toBeVisible();
  await expect(page.getByLabel("Code from the email")).toBeFocused();
  await expectAccessible(page);
});
