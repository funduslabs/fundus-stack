import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

const CONTACT = "https://example.com/contact";

/** The explanation of the feature; the page of the modules and services has one for each of the two. */
const explanationOf = (page: Page, feature: string): Locator =>
  page.locator("[data-slot=alert]").filter({ hasText: `“${feature}” is not available in this demo` });

/** The explanation of the feature and its link, once on the page. */
async function expectExplained(page: Page, feature: string): Promise<void> {
  const explanation = explanationOf(page, feature);
  await expect(explanation).toHaveCount(1);
  await expect(explanation.getByRole("link", { name: "Talk to Us" })).toHaveAttribute("href", CONTACT);
}

// The address of each story asks for the form (`?action=…`), as the command menu does.
for (const { id, demo = `${id}-in-demo`, feature, button } of [
  { id: "webhooks--webhooks", feature: "Webhooks", button: "Add Webhook" },
  { id: "secret-sources--secret-sources", feature: "Secret Sources", button: "New Source" },
  {
    id: "identity-providers--identity-providers",
    feature: "Identity Providers",
    button: "Add Identity Provider",
  },
  {
    id: "modules-and-services--modules-and-services",
    demo: "modules-and-services--register-customer-service-in-demo",
    feature: "Backend Services",
    button: "Register a Backend Service",
  },
  {
    id: "modules-and-services--modules-and-services",
    demo: "modules-and-services--in-demo",
    feature: "Frontend Modules",
    button: "Register a Frontend Module",
  },
  { id: "secrets--secrets", feature: "Store Secrets", button: "New Secret" },
]) {
  test(`${feature}: a demo explains why there is no "${button}", also when the address asks for the form`, async ({
    page,
  }) => {
    await openStory(page, `routes-${demo}`);
    await expectExplained(page, feature);
    await expectSettledAccessible(page);
    await expect(page.getByRole("button", { name: button, exact: true })).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test(`${feature}: every other organization has "${button}"`, async ({ page }) => {
    await openStory(page, `routes-${id}`);
    await expect(page.getByRole("button", { name: button, exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveCount(0);
  });
}

for (const { id, feature, off, stays } of [
  {
    id: "webhook--webhook",
    feature: "Webhooks",
    off: ["Edit", "Disable", "Rotate Secret", /^Actions for/u],
    stays: "Delete",
  },
  {
    id: "secret-source--secret-source",
    feature: "Secret Sources",
    off: ["Edit", "Test Connection"],
    stays: "Delete",
  },
  {
    id: "identity-provider--identity-provider",
    feature: "Identity Providers",
    off: ["Edit", "Disable", "Test"],
    stays: "Delete",
  },
  {
    id: "customer-service--customer-service",
    feature: "Backend Services",
    off: ["Edit", "Disable"],
    stays: "Remove",
  },
  {
    id: "customer-module--customer-module",
    feature: "Frontend Modules",
    off: ["Edit", "Switch Off"],
    stays: "Remove",
  },
  { id: "secrets--secret", feature: "Store Secrets", off: ["Replace Value"], stays: "Delete" },
]) {
  test(`${feature}: what a demo already has can be read and deleted, but not changed`, async ({ page }) => {
    await openStory(page, `routes-${id}-in-demo`);
    await expectExplained(page, feature);
    await expectSettledAccessible(page);
    await expect(page.getByRole("button", { name: stays, exact: true })).toBeVisible();
    for (const name of off) await expect(page.getByRole("button", { name, exact: true })).toHaveCount(0);
    // Nor a form with its save bar.
    await expect(page.locator("[data-slot=save-bar]")).toHaveCount(0);
  });

  test(`${feature}: every other organization changes what it has`, async ({ page }) => {
    await openStory(page, `routes-${id}`);
    for (const name of off)
      await expect(page.getByRole("button", { name, exact: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveCount(0);
  });
}

test("the page of a secret source in a demo does not make the platform call the source", async ({ page }) => {
  const tests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/test")) tests.push(request.url());
  });
  await openStory(page, "routes-secret-source--secret-source-in-demo");
  await expectExplained(page, "Secret Sources");
  await expectSettledAccessible(page);
  expect(tests).toEqual([]);
});

test("the command menu of a demo leads to the explanation instead of the form", async ({ page }) => {
  await openStory(page, "routes-webhook--webhook-in-demo");
  await expectExplained(page, "Webhooks");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("New Secret");
  await page.getByRole("option", { name: "New Secret" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Secrets" })).toBeVisible();
  await expectExplained(page, "Store Secrets");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("folders, which hold no credential, can still be created in a demo", async ({ page }) => {
  await openStory(page, "routes-secrets--secrets-in-demo");
  await expect(page.getByRole("button", { name: "New Folder" })).toBeVisible();
});

test("a member who could not store a secret anyway gets no explanation", async ({ page }) => {
  await openStory(page, "routes-secrets--secrets-in-demo-as-member");
  await expect(page.getByRole("link", { name: "payments" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveCount(0);
});

test("the explanation is in German for a German user", async ({ page }) => {
  await openStory(page, "routes-secrets--secrets-in-demo-in-german");
  await expect(page.getByText(/Secrets speichern/u)).toBeVisible();
});

for (const { id, title, feature, how } of [
  {
    id: "modules-and-services--in-demo",
    title: "Backend Services",
    feature: "platform.connect_customer_services",
    how: "",
  },
  {
    id: "webhooks--webhooks-in-demo",
    title: "Webhooks",
    feature: "platform.add_webhooks",
    how: ", also when the report fails",
  },
]) {
  test(`"Talk to Us" opens the contact and reports ${feature}${how}`, async ({ page, context }) => {
    await context.route(CONTACT, (route) => route.fulfill({ contentType: "text/html", body: "Contact" }));
    await openStory(page, `routes-${id}`);
    const link = explanationOf(page, title).getByRole("link", { name: "Talk to Us" });
    const opened = context.waitForEvent("page");
    await link.click();
    await expect(await opened).toHaveURL(CONTACT);
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, "storyDemoContacts") as unknown))
      .toEqual([feature]);
    await expect(link).toBeVisible();
    await expect(page.getByRole("status")).toHaveCount(0);
  });
}

test('"Talk to Us" opens the contact and sends nothing unless the installation wants to know', async ({
  page,
  context,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/demo-contact-requests")) sent.push(request.url());
  });
  await context.route(CONTACT, (route) => route.fulfill({ contentType: "text/html", body: "Contact" }));
  await openStory(page, "routes-webhooks--webhooks-in-demo-without-report");
  const opened = context.waitForEvent("page");
  await page.getByRole("link", { name: "Talk to Us" }).click();
  await expect(await opened).toHaveURL(CONTACT);
  expect(sent).toEqual([]);
});
