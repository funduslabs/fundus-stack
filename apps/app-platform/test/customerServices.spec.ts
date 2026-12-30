import type { Locator, Page } from "playwright/test";
import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";
import { chooseRowAction } from "./support/chooseRowAction.ts";

/** A PEM the stories' platform accepts as a certificate authority. */
const AUTHORITY = "-----BEGIN CERTIFICATE-----\nMIIBkTCCATegAwIBAgIUStoryOrders\n-----END CERTIFICATE-----";

/** Fills the dialog that registers a customer service. */
async function fill(
  dialog: Locator,
  values: { slug: string; url: string; authority?: string },
): Promise<void> {
  await dialog.getByRole("textbox", { name: "Slug" }).fill(values.slug);
  await dialog.getByRole("textbox", { name: "URL" }).fill(values.url);
  await dialog
    .getByRole("textbox", { name: "Certificate authority of the server" })
    .fill(values.authority ?? AUTHORITY);
}

/** The section of a customer service's page that shows its manifest. */
function manifestSection(page: Page): Locator {
  return page.locator("section", { has: page.getByRole("heading", { level: 2, name: "Manifest" }) });
}

test("an admin registers a customer service and opens it", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--modules-and-services");
  await expect(page.getByRole("link", { name: "Invoices" })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Register a Backend Service" }).click();
  const dialog = page.getByRole("dialog", { name: "Register a Backend Service" });
  await fill(dialog, { slug: "x-orders", url: "https://orders.kestrel.example" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Orders");
  await dialog.getByRole("button", { name: "Register" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  await expect(page.getByText("/api/x-orders")).toBeVisible();
  await page.getByRole("link", { name: "Modules and Services" }).first().click();
  await expect(page.getByRole("link", { name: "Orders" })).toBeVisible();
});

test("a slug of the wrong form or one the organization has is refused at the slug", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-customer-service");
  const dialog = page.getByRole("dialog", { name: "Register a Backend Service" });
  const slug = dialog.getByRole("textbox", { name: "Slug" });

  await fill(dialog, { slug: "orders", url: "https://orders.kestrel.example" });
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByText("Start with x-, then use only lower-case letters")).toBeVisible();
  await expect(slug).toBeFocused();

  await slug.fill("x-invoices");
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByText("Your organization already has a service with this slug.")).toBeVisible();
  await expectAccessible(page);
});

test("a URL the platform does not reach is refused at the URL", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-customer-service");
  const dialog = page.getByRole("dialog", { name: "Register a Backend Service" });

  await fill(dialog, { slug: "x-orders", url: "http://orders.kestrel.example" });
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByText("Enter an https URL without user name")).toBeVisible();

  await dialog.getByRole("textbox", { name: "URL" }).fill("https://169.254.169.254/");
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByText("must not name a loopback, link-local or metadata address")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "URL" })).toBeFocused();
});

test("an admin sees why a customer service's manifest is invalid", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--modules-and-services");
  const payroll = page.getByRole("row", { name: /Payroll/u });
  await expect(payroll.getByText("Invalid", { exact: true })).toBeVisible();
  await expect(payroll.getByText(/declares no SpiceDB schema/u)).toBeVisible();
  await expect(
    page.getByRole("row", { name: /Invoices/u }).getByText("Valid", { exact: true }),
  ).toBeVisible();

  await payroll.getByRole("link", { name: "Payroll" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Payroll" })).toBeVisible();
  const manifest = manifestSection(page);
  await expect(manifest.getByText("Invalid", { exact: true })).toBeVisible();
  await expect(manifest.getByText(/declares no SpiceDB schema/u)).toBeVisible();
  await expect(manifest.getByText("Never", { exact: true })).toBeVisible();
  await expectAccessible(page);
});

test("a newly registered customer service waits for its manifest", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-customer-service");
  const dialog = page.getByRole("dialog", { name: "Register a Backend Service" });
  await fill(dialog, { slug: "x-orders", url: "https://orders.kestrel.example" });
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "x-orders" })).toBeVisible();
  await expect(manifestSection(page).getByText("Not read yet")).toBeVisible();
});

test("an admin disables a customer service and removes it", async ({ page }) => {
  await openStory(page, "routes-customer-service--customer-service");
  await expect(page.getByRole("heading", { level: 1, name: "Invoices" })).toBeVisible();

  await page.getByRole("button", { name: "Disable" }).click();
  await expect(page.getByRole("button", { name: "Enable" })).toBeVisible();
  await expect(page.getByText("Disabled", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Remove" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Remove “Invoices”?" });
  await confirm.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Modules and Services" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Invoices" })).toHaveCount(0);
});

test("an admin copies and downloads the certificate authority of the organization", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--certificate-authority");
  await expect(page.getByRole("dialog", { name: "Certificate Authority" })).toBeVisible();
  await expect(page.getByText("3F:A2:9C:11", { exact: false })).toBeVisible();
  await expectAccessible(page);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("certificate-authority.pem");
  const content = await (await file.createReadStream()).toArray();
  expect(Buffer.concat(content).toString("utf8")).toContain("-----BEGIN CERTIFICATE-----");
  expect(Buffer.concat(content).toString("utf8")).not.toContain("PRIVATE KEY");
});

test("an admin edits a backend service in a dialog, and only the change is sent", async ({ page }) => {
  const patches: unknown[] = [];
  page.on("request", (request) => {
    if (request.method() === "PATCH") patches.push(request.postDataJSON().data.attributes);
  });
  await openStory(page, "routes-customer-service--customer-service");
  const opener = page.getByRole("button", { name: "Edit" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Edit Backend Service" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Billing");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByRole("heading", { level: 1, name: "Billing" })).toBeVisible();
  expect(patches).toEqual([{ name: "Billing" }]);
});

test("the menu of a row edits a backend service, which stays in the list", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--only-customer-services");
  await chooseRowAction(page, "Invoices", "Edit");
  const dialog = page.getByRole("dialog", { name: "Edit Backend Service" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Billing");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("link", { name: "Billing" })).toBeVisible();
});

test("the certificate authority opens above the page and gives the focus back", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--modules-and-services");
  const opener = page.getByRole("button", { name: "Certificate Authority" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Certificate Authority" });
  await expect(dialog.getByText("What your servers trust")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
