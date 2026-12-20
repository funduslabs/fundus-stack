import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page, Request } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

const CUSTOMER_MODULES = "/api/platform/v1/organization/customer-modules";

/** Every request the page sends from now on, to any address. */
function recordRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => requests.push(request));
  return requests;
}

/** The changes (anything but `GET` and `HEAD`) among `requests`. */
const changesOf = (requests: readonly Request[]) =>
  requests.filter((request) => request.method() !== "GET" && request.method() !== "HEAD");

/** Fills the dialog that registers a customer module. */
async function fill(dialog: Locator, values: { slug: string; name: string; url: string }): Promise<void> {
  await dialog.getByRole("textbox", { name: "Slug" }).fill(values.slug);
  await dialog.getByRole("textbox", { name: "Name" }).fill(values.name);
  await dialog.getByRole("textbox", { name: "URL" }).fill(values.url);
}

/** The warnings the page shows. */
const warnings = (page: Page) => page.getByRole("region", { name: "Warnings" });

/** The confirmation of a module's risk. */
const risk = (page: Page) =>
  page.getByRole("alertdialog", { name: "Run this module for everyone in your organization?" });

test("an admin registers a customer module after confirming its risk", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a customer module" });
  await fill(dialog, { slug: "x-orders", name: "Orders", url: "https://orders.kestrel.example/module" });
  await dialog.getByRole("textbox", { name: "Description" }).fill("Orders of the shop");
  await dialog.getByRole("button", { name: "Register" }).click();

  const confirmation = risk(page);
  await expect(confirmation).toBeVisible();
  await expect(confirmation.getByText("with the session of every user")).toBeVisible();
  await expect(confirmation.getByText("can change the module's code at any time")).toBeVisible();
  // Nothing is sent before the risk is confirmed.
  expect(changesOf(requests)).toEqual([]);
  await expectSettledAccessible(page);

  await confirmation.getByRole("button", { name: "I understand, continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Orders" })).toBeVisible();
  const posts = changesOf(requests);
  expect(posts.map((request) => [request.method(), new URL(request.url()).pathname])).toEqual([
    ["POST", CUSTOMER_MODULES],
  ]);
  expect(posts[0]?.postDataJSON()).toEqual({
    data: {
      type: "customer-modules",
      attributes: {
        slug: "x-orders",
        name: "Orders",
        description: "Orders of the shop",
        url: "https://orders.kestrel.example/module",
      },
    },
  });

  await page.getByRole("link", { name: "Modules" }).first().click();
  await expect(page.getByRole("row", { name: /Orders/u }).getByText("On the next page load")).toBeVisible();
});

test("a slug without x- is refused at the slug, and nothing is sent", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a customer module" });
  await fill(dialog, { slug: "orders", name: "Orders", url: "https://orders.kestrel.example/module" });
  await dialog.getByRole("button", { name: "Register" }).click();

  await expect(dialog.getByText("Start with x-, then use only lower-case letters")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Slug" })).toBeFocused();
  await expect(risk(page)).toHaveCount(0);
  expect(changesOf(requests)).toEqual([]);
  await expectAccessible(page);
});

test("a slug the organization has and a URL the platform refuses show at their fields", async ({ page }) => {
  await openStory(page, "routes-modules--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a customer module" });

  await fill(dialog, { slug: "x-banner-a", name: "Another banner", url: "https://banner.kestrel.example" });
  await dialog.getByRole("button", { name: "Register" }).click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(dialog.getByText("Your organization already has a module with this slug.")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Slug" })).toBeFocused();

  await dialog.getByRole("textbox", { name: "Slug" }).fill("x-banner-c");
  await dialog.getByRole("textbox", { name: "URL" }).fill("https://169.254.169.254/module");
  await dialog.getByRole("button", { name: "Register" }).click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(dialog.getByText("The platform does not accept this URL.")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "URL" })).toBeFocused();
});

test("lists every module in registration order with its source, version and state", async ({ page }) => {
  await openStory(page, "routes-modules--modules");
  const rows = page.getByRole("row");
  await expect(rows.filter({ hasText: "Banner A" }).getByText("Active", { exact: true })).toBeVisible();
  const names = await page
    .getByRole("table", { name: "Modules" })
    .locator("tbody tr td:first-child")
    .allInnerTexts();
  expect(names).toEqual([
    "Notes",
    "MCP Gateway",
    "Connector",
    "Legacy",
    "Banner A",
    "Banner B",
    "Broken",
    "Outdated",
    "Archive",
  ]);
  const notes = rows.filter({ hasText: "Notes" });
  await expect(notes.getByText("Installation")).toBeVisible();
  await expect(notes.getByText("1.0.0")).toBeVisible();
  await expect(notes.getByRole("link")).toHaveCount(0);
  await expect(rows.filter({ hasText: "Legacy" }).getByText("Unavailable")).toBeVisible();
  await expect(rows.filter({ hasText: "Broken" }).getByText("Defective")).toBeVisible();
  const archive = rows.filter({ hasText: "Archive" });
  await expect(archive.getByText("Customer")).toBeVisible();
  await expect(archive.getByText("Off", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Show the certificate authority" })).toHaveAttribute(
    "href",
    "/organization/certificate-authority",
  );
  await expectAccessible(page);
});

test("shows the host's warnings live, and sends none of them anywhere", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules--modules");
  const shown = warnings(page);

  const conflict = shown
    .getByRole("listitem")
    .filter({ hasText: "Several modules want one place: Banner A, Banner B" });
  await expect(conflict).toBeVisible();
  await expect(conflict.getByRole("code")).toHaveText("notes.notebooks.banner");

  const defective = shown.getByRole("listitem").filter({ hasText: "Defective and off: Broken" });
  await expect(defective.getByText(/x-broken is defective/u)).toBeVisible();

  const ignored = shown.getByRole("listitem").filter({ hasText: "A plugin is ignored: Outdated" });
  await expect(
    ignored.getByText(/version 2 of notes\.notebooks\.banner, which is not offered/u),
  ).toBeVisible();

  await expect(shown.getByRole("listitem").filter({ hasText: "Could not be loaded: Legacy" })).toBeVisible();

  // The page only reads; no warning leaves the browser.
  expect(changesOf(requests)).toEqual([]);
  for (const request of requests) {
    expect(request.url()).not.toMatch(/defective|not offered|takes one plugin/u);
  }
});

test("without the permission to manage modules the page is not found and shows no warning", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules--without-permission");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  await expect(warnings(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Modules" })).toHaveCount(0);
  expect(requests.filter((request) => request.url().includes("/customer-modules"))).toEqual([]);
});

test("a defective module's page says why", async ({ page }) => {
  await openStory(page, "routes-customer-module--defective");
  await expect(page.getByText("Defective", { exact: true })).toBeVisible();
  await expect(page.getByText(/x-broken is defective/u)).toBeVisible();
});

test("a new URL asks to confirm the risk, a new name does not", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-customer-module--customer-module");
  await expect(page.getByRole("link", { name: "Modules" }).first()).toHaveAttribute(
    "href",
    "/organization/modules",
  );

  await page.getByRole("textbox", { name: "Name" }).fill("Banner Alpha");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Banner Alpha" })).toBeVisible();
  await expect(risk(page)).toHaveCount(0);

  await page.getByRole("textbox", { name: "URL" }).fill("https://alpha.kestrel.example/module");
  await page.getByRole("button", { name: "Save" }).click();
  await risk(page).getByRole("button", { name: "Cancel" }).click();
  expect(changesOf(requests)).toHaveLength(1);

  await page.getByRole("button", { name: "Save" }).click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(risk(page)).toHaveCount(0);
  const patches = changesOf(requests);
  expect(patches).toHaveLength(2);
  expect(patches[1]?.postDataJSON()).toMatchObject({
    data: { attributes: { url: "https://alpha.kestrel.example/module" } },
  });
});

test("an admin switches a customer module off and on and removes it", async ({ page }) => {
  await openStory(page, "routes-customer-module--customer-module");
  await expect(page.getByRole("heading", { level: 1, name: "Banner A" })).toBeVisible();

  await page.getByRole("button", { name: "Switch off" }).click();
  await expect(page.getByRole("button", { name: "Switch on" })).toBeVisible();
  await expect(page.getByText("Off", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Switch on" }).click();
  await expect(page.getByRole("button", { name: "Switch off" })).toBeVisible();

  await page.getByRole("button", { name: "Remove" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Remove Banner A?" });
  await confirm.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Modules" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Banner A" })).toHaveCount(0);
});
