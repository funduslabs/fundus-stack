import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** When the forms of the console say that an entry is wrong (§ 13.5 of the policies). */

test("a wrong entry is named on leaving the field, and right as soon as it is", async ({ page }) => {
  await openStory(page, "routes-users--invite-user");
  const dialog = page.getByRole("dialog", { name: "Invite a User" });
  const email = dialog.getByRole("textbox", { name: /Email/u });
  const problem = dialog.getByText("Enter an email address like name@example.com.");
  await email.pressSequentially("carol");
  await expect(problem).toHaveCount(0);
  await email.press("Tab");
  await expect(problem).toBeVisible();
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expectSettledAccessible(page);
  await email.fill("carol@kestrel.example");
  await expect(problem).toHaveCount(0);
});

test("an empty field nobody typed in says nothing until the form is sent, then gets the focus", async ({
  page,
}) => {
  await openStory(page, "routes-teams--create-team");
  const dialog = page.getByRole("dialog");
  const name = dialog.getByRole("textbox", { name: "Name" });
  const missing = dialog.getByText("Fill in this field.");
  await name.focus();
  await name.press("Tab");
  await expect(missing).toHaveCount(0);
  const submit = dialog.locator('button[type="submit"]');
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(missing).toBeVisible();
  await expect(name).toBeFocused();
});

test("a form with a wrong entry can be left with one click", async ({ page }) => {
  await openStory(page, "routes-users--invite-user");
  const dialog = page.getByRole("dialog", { name: "Invite a User" });
  await dialog.getByRole("textbox", { name: /Email/u }).fill("carol");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
});
