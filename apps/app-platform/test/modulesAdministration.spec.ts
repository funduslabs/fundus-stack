import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page, Request } from "playwright/test";
import { chooseRowAction } from "./support/chooseRowAction.ts";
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

/** The section with the checks of a module on its page. */
const checks = (page: Page) =>
  page.locator("section", { has: page.getByRole("heading", { name: "Checks", exact: true }) });

/** The steps of the checks, as the page lists them. */
const steps = (page: Page) => checks(page).getByRole("list", { name: "Steps of the checks" });

/** Registers a customer module through the dialog of the story `RegisterModule`, confirming its risk. */
async function register(page: Page, values: { slug: string; name: string; url: string }): Promise<void> {
  await openStory(page, "routes-modules-and-services--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a Frontend Module" });
  await fill(dialog, values);
  await dialog.getByRole("button", { name: "Register" }).click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: values.name })).toBeVisible();
}

/** The method, path and attributes of every change among `requests`. */
const sentChangesOf = (requests: readonly Request[]) =>
  changesOf(requests).map((request) => [
    request.method(),
    new URL(request.url()).pathname,
    (request.postDataJSON() as { data?: { attributes?: unknown } } | null)?.data?.attributes,
  ]);

test("an admin registers a customer module after confirming its risk, and it is switched on once its checks passed", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules-and-services--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a Frontend Module" });
  await fill(dialog, {
    slug: "x-invoices",
    name: "Invoices",
    url: "https://invoices.kestrel.example/module",
  });
  await dialog.getByRole("textbox", { name: "Description" }).fill("Invoices of the shop");
  await dialog.getByRole("button", { name: "Register" }).click();

  const confirmation = risk(page);
  await expect(confirmation).toBeVisible();
  await expect(confirmation.getByText("with the session of every user")).toBeVisible();
  await expect(confirmation.getByText("can change the module's code at any time")).toBeVisible();
  // Nothing is sent before the risk is confirmed.
  expect(changesOf(requests)).toEqual([]);
  await expectSettledAccessible(page);

  await confirmation.getByRole("button", { name: "I understand, continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Invoices" })).toBeVisible();
  await expect(
    checks(page).getByText("The checks passed: “Invoices” is on from the next page load."),
  ).toBeVisible();
  await expect(steps(page).getByRole("listitem")).toHaveText([
    "Loaded through the module proxy: passed",
    "Configuration, slug, platform version, extension points, plugins and isEnabled: passed",
    "Plugins for the extension points of the console and its modules: passed",
  ]);
  await expect(page.getByRole("button", { name: "Switch Off" })).toBeVisible();

  // Registered switched off, then switched on with the version it was saved with; nothing else is sent.
  const sent = changesOf(requests);
  expect(sentChangesOf(requests)).toEqual([
    [
      "POST",
      CUSTOMER_MODULES,
      {
        slug: "x-invoices",
        name: "Invoices",
        description: "Invoices of the shop",
        url: "https://invoices.kestrel.example/module",
        status: "disabled",
      },
    ],
    [
      "PATCH",
      expect.stringMatching(/^\/api\/platform\/v1\/organization\/customer-modules\/[^/]+$/u),
      { status: "active" },
    ],
  ]);
  expect(sent[1]?.headers()["if-match"]).toMatch(/^"/u);
  await expectAccessible(page);

  await page.getByRole("link", { name: "Modules and Services" }).first().click();
  await expect(page.getByRole("row", { name: /Invoices/u }).getByText("On the next page load")).toBeVisible();
});

test("a module whose configuration names another slug than its registration is saved and stays off", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await register(page, { slug: "x-renamed", name: "Renamed", url: "https://renamed.kestrel.example" });

  await expect(checks(page).getByText("The checks failed: “Renamed” stays off.")).toBeVisible();
  await expect(checks(page).getByText(/x-renamed-elsewhere/u)).toBeVisible();
  await expect(steps(page).getByRole("listitem")).toHaveText([
    "Loaded through the module proxy: passed",
    "Configuration, slug, platform version, extension points, plugins and isEnabled: failed",
    "Plugins for the extension points of the console and its modules: not run",
  ]);
  await expect(page.getByText("Off", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch On" })).toBeVisible();
  // Saved switched off, and never switched on.
  expect(sentChangesOf(requests).map(([method]) => method)).toEqual(["POST"]);
  expect(changesOf(requests)[0]?.postDataJSON()).toMatchObject({
    data: { attributes: { status: "disabled" } },
  });
});

test("a defective module is saved and stays off, with the reason, and nothing about it is sent", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await register(page, { slug: "x-faulty", name: "Faulty", url: "https://faulty.kestrel.example" });

  await expect(checks(page).getByText("The checks failed: “Faulty” stays off.")).toBeVisible();
  await expect(checks(page).getByText(/x-faulty is defective/u)).toBeVisible();
  await expect(page.getByText("Off", { exact: true })).toBeVisible();
  expect(sentChangesOf(requests).map(([method]) => method)).toEqual(["POST"]);
  for (const request of requests) {
    expect(request.url()).not.toMatch(/defective|stays off|checks failed/u);
    expect(request.postData() ?? "").not.toMatch(/defective|reason|problems/u);
  }
});

test("a module that cannot be loaded for its checks stays off", async ({ page }) => {
  const requests = recordRequests(page);
  await register(page, { slug: "x-orders", name: "Orders", url: "https://orders.kestrel.example" });

  await expect(checks(page).getByText("The checks failed: “Orders” stays off.")).toBeVisible();
  await expect(checks(page).getByText(/x-orders could not be loaded/u)).toBeVisible();
  await expect(steps(page).getByRole("listitem").first()).toHaveText(
    "Loaded through the module proxy: failed",
  );
  expect(sentChangesOf(requests).map(([method]) => method)).toEqual(["POST"]);
});

test("a module that wants a place another module has passes, is switched on and names the conflict", async ({
  page,
}) => {
  await register(page, { slug: "x-banner-c", name: "Banner C", url: "https://banner-c.kestrel.example" });

  await expect(
    checks(page).getByText("The checks passed: “Banner C” is on from the next page load."),
  ).toBeVisible();
  const conflict = checks(page)
    .getByRole("listitem")
    .filter({ hasText: /Several modules want one place: Banner A, Banner B, x-banner-c/u });
  await expect(conflict).toBeVisible();
  await expect(conflict.getByRole("code")).toHaveText("notes.notebooks.banner");
  await expect(conflict.getByText(/plugin \S+ of x-banner-a is used/u)).toBeVisible();
});

test("a slug without x- is refused at the slug, and nothing is sent", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules-and-services--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a Frontend Module" });
  await fill(dialog, { slug: "orders", name: "Orders", url: "https://orders.kestrel.example/module" });
  await dialog.getByRole("button", { name: "Register" }).click();

  await expect(dialog.getByText("Start with x-, then use only lower-case letters")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Slug" })).toBeFocused();
  await expect(risk(page)).toHaveCount(0);
  expect(changesOf(requests)).toEqual([]);
  await expectAccessible(page);
});

test("a slug the organization has and a URL the platform refuses show at their fields", async ({ page }) => {
  await openStory(page, "routes-modules-and-services--register-module");
  const dialog = page.getByRole("dialog", { name: "Register a Frontend Module" });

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
  await openStory(page, "routes-modules-and-services--modules-and-services");
  const rows = page.getByRole("row");
  await expect(rows.filter({ hasText: "Banner A" }).getByText("Active", { exact: true })).toBeVisible();
  const cells = await page
    .getByRole("table", { name: "Frontend modules" })
    .locator("tbody tr td:first-child")
    .allInnerTexts();
  // Below the name of a module of the installation a badge says so.
  expect(cells.map((text) => text.split("\n")[0])).toEqual([
    "Notes",
    "Gateway",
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
  await expect(archive.getByText("Installation")).toHaveCount(0);
  await expect(archive.getByText("Off", { exact: true })).toBeVisible();
  await expectAccessible(page);
});

test("shows the host's warnings live, and sends none of them anywhere", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules-and-services--modules-and-services");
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
  await openStory(page, "routes-modules-and-services--without-permission");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  await expect(warnings(page)).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Modules and Services" })).toHaveCount(0);
  expect(requests.filter((request) => request.url().includes("/customer-modules"))).toEqual([]);
});

test("a defective module's page says why", async ({ page }) => {
  await openStory(page, "routes-customer-module--defective");
  await expect(page.getByText("Defective", { exact: true })).toBeVisible();
  await expect(page.getByText(/x-broken is defective/u)).toBeVisible();
});

test("a new URL asks to confirm the risk and runs the checks again, a new name does neither", async ({
  page,
}) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-customer-module--customer-module");
  await expect(page.getByRole("link", { name: "Modules and Services" }).first()).toHaveAttribute(
    "href",
    "/organization/modules-and-services",
  );

  const edit = page.getByRole("dialog", { name: "Edit Frontend Module" });
  const save = edit.getByRole("button", { name: "Save Changes" });
  await page.getByRole("button", { name: "Edit" }).click();
  await edit.getByRole("textbox", { name: "Name" }).fill("Banner Alpha");
  await save.click();
  await expect(edit).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "Banner Alpha" })).toBeVisible();
  await expect(risk(page)).toHaveCount(0);
  await expect(checks(page)).toHaveCount(0);

  await page.getByRole("button", { name: "Edit" }).click();
  await edit.getByRole("textbox", { name: "URL" }).fill("https://alpha.kestrel.example/module");
  await save.click();
  await risk(page).getByRole("button", { name: "Cancel" }).click();
  expect(changesOf(requests)).toHaveLength(1);

  await save.click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(risk(page)).toHaveCount(0);
  await expect(edit).toBeHidden();
  // The new URL is saved switched off, checked in this browser, then switched on again.
  await expect(
    checks(page).getByText("The checks passed: “Banner Alpha” is on from the next page load."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch Off" })).toBeVisible();
  expect(sentChangesOf(requests).map(([, , attributes]) => attributes)).toEqual([
    { name: "Banner Alpha" },
    { url: "https://alpha.kestrel.example/module", status: "disabled" },
    { status: "active" },
  ]);
});

test("an admin switches a customer module off, on after its checks, and removes it", async ({ page }) => {
  await openStory(page, "routes-customer-module--customer-module");
  await expect(page.getByRole("heading", { level: 1, name: "Banner A" })).toBeVisible();

  await page.getByRole("button", { name: "Switch Off" }).click();
  await expect(page.getByRole("button", { name: "Switch On" })).toBeVisible();
  await expect(page.getByText("Off", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Switch On" }).click();
  await expect(
    checks(page).getByText("The checks passed: “Banner A” is on from the next page load."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Switch Off" })).toBeVisible();

  await page.getByRole("button", { name: "Remove" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Remove “Banner A”?" });
  await confirm.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Modules and Services" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Banner A" })).toHaveCount(0);
});

test("each list shows for its own permission only", async ({ page }) => {
  const requests = recordRequests(page);
  await openStory(page, "routes-modules-and-services--only-customer-services");
  await expect(page.getByRole("heading", { level: 2, name: "Backend Services" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Frontend Modules" })).toHaveCount(0);
  await expect(warnings(page)).toHaveCount(0);
  expect(requests.filter((request) => request.url().includes("/customer-modules"))).toEqual([]);

  await openStory(page, "routes-modules-and-services--only-modules");
  await expect(page.getByRole("heading", { level: 2, name: "Frontend Modules" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Backend Services" })).toHaveCount(0);
});

test("with a page of the products, only the organization's own modules and their warnings show", async ({
  page,
}) => {
  await openStory(page, "routes-modules-and-services--with-products-page");
  const table = page.getByRole("table", { name: "Frontend modules" });
  await expect(table.getByRole("link", { name: "Banner A" })).toBeVisible();
  await expect(table.getByText("Installation")).toHaveCount(0);
  await expect(table.getByRole("row", { name: /^(?:Notes|Gateway|Legacy|Fundus Cloud)/u })).toHaveCount(0);
  await expect(warnings(page).getByText("Defective and off: Broken")).toBeVisible();
  await expect(warnings(page).getByText(/Legacy/u)).toHaveCount(0);
});

test("a new URL from the menu of a row leads to the module's page, where its checks run", async ({
  page,
}) => {
  await openStory(page, "routes-modules-and-services--only-modules");
  await chooseRowAction(page, "Banner A", "Edit");
  const dialog = page.getByRole("dialog", { name: "Edit Frontend Module" });
  await dialog.getByRole("textbox", { name: "URL" }).fill("https://alpha.kestrel.example/module");
  await dialog.getByRole("button", { name: "Save Changes" }).click();
  await risk(page).getByRole("button", { name: "I understand, continue" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Banner A" })).toBeVisible();
  await expect(checks(page).getByText(/^The checks passed/u)).toBeVisible();
  await expect(page.getByText("https://alpha.kestrel.example/module")).toBeVisible();
});
