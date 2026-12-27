import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The support page: whom to contact, and the details to send along. */

test("the support page names the contact and the details of the installation", async ({ page }) => {
  await openStory(page, "routes-support--support");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: "Contact Us" })).toHaveAttribute("target", "_blank");
  for (const term of ["Organization", "Address", "Platform version", "Browser"]) {
    await expect(main.getByRole("term").filter({ hasText: term })).toBeVisible();
  }
  await expect(main.getByRole("button", { name: "Copy Details" })).toBeVisible();
});

test("a product that is not enabled leads to the support page", async ({ page }) => {
  await openStory(page, "routes-products--products");
  await page
    .getByRole("list", { name: "Additional Products" })
    .getByRole("link", { name: "Contact Us" })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Support" })).toBeVisible();
});
