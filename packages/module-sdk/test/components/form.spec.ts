import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

test.describe("Form", () => {
  test("names a wrong entry once the user leaves the field, until it is right", async ({ page }) => {
    await openStory(page, "forms-form--default");
    const address = page.getByRole("textbox", { name: "Address" });
    const problem = page.getByText("Enter an address that starts with https://.");
    await address.pressSequentially("http://server");
    await expect(problem).toHaveCount(0);
    await address.press("Tab");
    await expect(problem).toBeVisible();
    await expect(address).toHaveAttribute("aria-invalid", "true");
    await expectAccessible(page, { scope: "component" });
    await address.fill("https://server.example");
    await expect(problem).toHaveCount(0);
    // Wrong again while typing: it waits until the user leaves once more.
    await address.fill("ftp://server.example");
    await expect(problem).toHaveCount(0);
  });

  test("says nothing about an empty field that was only passed", async ({ page }) => {
    await openStory(page, "forms-form--default");
    await page.getByRole("textbox", { name: "Name" }).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(page.getByText("Fill in this field.")).toHaveCount(0);
  });

  test("names everything that is missing on submit and focuses the first field", async ({ page }) => {
    await openStory(page, "forms-form--default");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Fill in this field.")).toHaveCount(2);
    await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused();
    await expectAccessible(page, { scope: "component" });
  });

  test("a problem without a field shows on submit, goes when solved and waits for the next", async ({
    page,
  }) => {
    await openStory(page, "forms-form--default");
    const problem = page.getByText("Choose a team.");
    await expect(problem).toHaveCount(0);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(problem).toBeVisible();
    await page.getByRole("button", { name: "Choose a Team" }).click();
    await expect(problem).toHaveCount(0);
    await page.getByRole("button", { name: "Remove the Team" }).click();
    await expect(problem).toHaveCount(0);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(problem).toBeVisible();
  });
});
