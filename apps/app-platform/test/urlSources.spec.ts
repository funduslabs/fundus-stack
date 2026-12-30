import type { Locator, Page, Request } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

// The module `x-partners` of `sampleModules.tsx` offers two addresses, which ask for a client certificate.

/** The address the tests choose. */
const ORDERS = "https://partners.kestrel.example/orders";

/** A PEM the stories' platform accepts as a certificate authority. */
const AUTHORITY = "-----BEGIN CERTIFICATE-----\nMIIBkTCCATegAwIBAgIUStoryOrders\n-----END CERTIFICATE-----";

/** Switches the URL field of a form to the source and chooses `Orders`. */
async function chooseOrders(page: Page, form: Locator): Promise<void> {
  await form.getByRole("radio", { name: "Partner systems" }).click();
  await form.getByRole("combobox", { name: /URL$/u }).click();
  await expect(page.getByRole("option", { name: "Archive" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("option", { name: /^Orders/u }).click();
  await expectRecognised(form);
}

/** The form shows the address `Orders` of the source, which cannot be edited. */
async function expectRecognised(form: Locator): Promise<void> {
  await expect(form.getByRole("radio", { name: "Partner systems" })).toBeChecked();
  await expect(form.getByRole("combobox", { name: /URL$/u })).toHaveText("Orders");
  const url = form.getByRole("textbox", { name: "URL of the address" });
  await expect(url).toHaveValue(ORDERS);
  await expect(url).toHaveAttribute("readonly", "");
  await expect(form.getByRole("link", { name: "Manage" })).toHaveAttribute("href", "/x-partners/orders");
}

/** The attributes of the resource the page creates next. */
function created(page: Page, path: string): Promise<Record<string, unknown>> {
  return page
    .waitForRequest(
      (request: Request) => request.method() === "POST" && new URL(request.url()).pathname.endsWith(path),
    )
    .then((request) => request.postDataJSON().data.attributes);
}

test("a secret source takes an address, which switches its client certificate on", async ({ page }) => {
  await openStory(page, "routes-secret-sources--create-secret-source-with-url-source");
  const dialog = page.getByRole("dialog", { name: "New Source" });
  const certificate = dialog.getByRole("switch", { name: "Client certificate (mTLS)" });
  await expect(certificate).not.toBeChecked();
  await dialog.getByLabel("Name").fill("Partner vault");
  await dialog.getByLabel("Slug").fill("partner-vault");
  await chooseOrders(page, dialog);
  await expect(certificate).toBeChecked();
  await expect(certificate).toBeDisabled();
  await expect(dialog.getByText("accepts only calls with a client certificate")).toBeVisible();
  await expectSettledAccessible(page);

  // Another URL gives the switch back as it was.
  await dialog.getByRole("radio", { name: "Custom URL" }).click();
  await dialog.getByRole("textbox", { name: "URL", exact: true }).fill("https://vault.kestrel.example");
  await expect(certificate).toBeEnabled();
  await expect(certificate).not.toBeChecked();
  await chooseOrders(page, dialog);

  const attributes = created(page, "/secret-sources");
  await dialog.getByRole("button", { name: "Register Source" }).click();
  expect(await attributes).toMatchObject({ url: ORDERS, isMtlsEnabled: true });
  await expect(page.getByRole("heading", { level: 1, name: "Partner vault" })).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  const edit = page.getByRole("dialog", { name: "Edit “Partner vault”" });
  await expectRecognised(edit);
  await expect(edit.getByRole("switch", { name: "Client certificate (mTLS)" })).toBeDisabled();
});

test("a customer service takes an address and shows it again", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-customer-service-with-url-source");
  const dialog = page.getByRole("dialog", { name: "Register a Backend Service" });
  await dialog.getByRole("textbox", { name: "Slug" }).fill("x-orders");
  await dialog.getByRole("textbox", { name: "Name" }).fill("Orders");
  await dialog.getByRole("textbox", { name: "Certificate authority of the server" }).fill(AUTHORITY);

  // Without an address, the focus goes to the list.
  await dialog.getByRole("radio", { name: "Partner systems" }).click();
  await dialog.getByRole("button", { name: "Register" }).click();
  await expect(dialog.getByRole("combobox", { name: "URL" })).toBeFocused();

  await chooseOrders(page, dialog);
  const attributes = created(page, "/customer-services");
  await dialog.getByRole("button", { name: "Register" }).click();
  expect(await attributes).toMatchObject({ url: ORDERS });
  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  await expectRecognised(page.getByRole("dialog", { name: "Edit Backend Service" }));
});

test("a customer module takes an address and shows it again", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-module-with-url-source");
  const dialog = page.getByRole("dialog", { name: "Register a Frontend Module" });
  await dialog.getByRole("textbox", { name: "Slug" }).fill("x-invoices");
  await dialog.getByRole("textbox", { name: "Name" }).fill("Invoices");
  await chooseOrders(page, dialog);
  const attributes = created(page, "/customer-modules");
  await dialog.getByRole("button", { name: "Register" }).click();
  await page
    .getByRole("alertdialog", { name: "Run this module for everyone in your organization?" })
    .getByRole("button", { name: "I understand, continue" })
    .click();
  expect(await attributes).toMatchObject({ url: ORDERS });
  await expect(page.getByRole("heading", { level: 1, name: "Invoices" })).toBeVisible();
  await page.getByRole("button", { name: "Edit" }).click();
  await expectRecognised(page.getByRole("dialog", { name: "Edit Frontend Module" }));
});

test("a webhook takes an address", async ({ page }) => {
  await openStory(page, "routes-webhooks--create-webhook-with-url-source");
  const dialog = page.getByRole("dialog", { name: "Add Webhook" });
  await dialog.getByRole("combobox", { name: "Event types" }).fill("gateway.*,");
  await page.keyboard.press("Tab");

  // Without an address, the focus goes to the list.
  await dialog.getByRole("radio", { name: "Partner systems" }).click();
  await dialog.getByRole("button", { name: "Create Webhook" }).click();
  await expect(dialog.getByRole("combobox", { name: "Endpoint URL" })).toBeFocused();

  await chooseOrders(page, dialog);
  await expectSettledAccessible(page);
  const attributes = created(page, "/webhook-subscriptions");
  await dialog.getByRole("button", { name: "Create Webhook" }).click();
  expect(await attributes).toMatchObject({ url: ORDERS });
});
