import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { ADMIN } from "./fixtures/platformFixtures.ts";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";
import { chooseRowAction } from "./support/chooseRowAction.ts";

const SERVICE_ACCOUNTS = "/api/platform/v1/organization/service-accounts";
const CI = "01900000-0004-7636-8900-000000000000";

/** Every change (anything but `GET`) the page sends to the platform API from now on. */
function recordChanges(page: Page): Request[] {
  const changes: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/") && request.method() !== "GET")
      changes.push(request);
  });
  return changes;
}

/** Where the console's router is. */
const pathnameOf = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const { router } = Reflect.get(window, "storyHost") as {
      router: { state: { location: { pathname: string } } };
    };
    return router.state.location.pathname;
  });

/** The main navigation. */
const navigation = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("lists the service accounts with status and owner", async ({ page }) => {
  await openStory(page, "routes-service-accounts--service-accounts");
  const table = page.getByRole("table", { name: "Service accounts of Kestrel Logistics" });
  await expect(table.getByRole("link", { name: "ci", exact: true })).toHaveAttribute(
    "href",
    `/organization/service-accounts/${CI}`,
  );
  const ci = table.getByRole("row").filter({ has: page.getByRole("link", { name: "ci", exact: true }) });
  await expect(ci.getByText("Active", { exact: true })).toBeVisible();
  await expect(ci.getByText("Ada", { exact: true })).toBeVisible();
  const nightly = table
    .getByRole("row")
    .filter({ has: page.getByRole("link", { name: "nightly", exact: true }) });
  await expect(nightly.getByText("Suspended", { exact: true })).toBeVisible();
  await expect(nightly.getByText("Bob", { exact: true })).toBeVisible();
  await expect(navigation(page).getByRole("link", { name: "Service Accounts" })).toHaveAttribute(
    "href",
    "/organization/service-accounts",
  );
  await expectSettledAccessible(page);
});

test("an admin creates a service account owned by them, opens it, and creates and revokes a client secret", async ({
  page,
}) => {
  const changes = recordChanges(page);
  await openStory(page, "routes-service-accounts--service-accounts");
  await page.getByRole("button", { name: "Create Service Account" }).click();
  const create = page.getByRole("dialog", { name: "Create Service Account" });
  await create.getByRole("textbox", { name: "Name" }).fill("deploy pipeline");
  await create.getByRole("button", { name: "Create" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "deploy pipeline" })).toBeVisible();
  const [created] = changes;
  expect(created?.method()).toBe("POST");
  expect(new URL(created?.url() ?? "").pathname).toBe(SERVICE_ACCOUNTS);
  expect(created?.headers()["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/u);
  expect(created?.postDataJSON()).toEqual({
    data: {
      type: "service-accounts",
      attributes: { name: "deploy pipeline" },
      relationships: { owner: { data: { type: "users", id: ADMIN.userId } } },
    },
  });
  const answer = await created?.response();
  const id = ((await answer?.json()) as { data: { id: string } } | undefined)?.data.id;
  expect(await pathnameOf(page)).toBe(`/organization/service-accounts/${id}`);
  await expect(page.getByText("No client credentials")).toBeVisible();

  await page.getByRole("button", { name: "Create Secret" }).click();
  const secret = page.getByRole("dialog", { name: "Create Secret" });
  await secret.getByRole("textbox", { name: "Name" }).fill("ci");
  await secret.getByRole("button", { name: "Create Secret" }).click();
  await expect(page.getByText("This is the only time the secret is shown.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Done" }).click();
  const credentials = page.getByRole("table", { name: "Client credentials of deploy pipeline" });
  await expect(credentials.getByRole("row", { name: /ci/u })).toBeVisible();
  await chooseRowAction(page, "ci", "Revoke");
  await page
    .getByRole("alertdialog", { name: "Revoke “ci”?" })
    .getByRole("button", { name: "Revoke" })
    .click();
  await expect(toasts(page).getByText("“ci” was revoked.")).toBeVisible();
  await expect(page.getByText("No client credentials")).toBeVisible();
});

test("suspends the account with the ETag it was read with, and reactivates it", async ({ page }) => {
  const changes = recordChanges(page);
  await openStory(page, "routes-service-account--service-account");
  await page.getByRole("button", { name: "Suspend" }).click();
  await page
    .getByRole("alertdialog", { name: "Suspend “ci”?" })
    .getByRole("button", { name: "Suspend" })
    .click();
  await expect(page.getByRole("button", { name: "Reactivate" })).toBeVisible();
  const [suspend] = changes;
  expect(suspend?.method()).toBe("PATCH");
  expect(new URL(suspend?.url() ?? "").pathname).toBe(`${SERVICE_ACCOUNTS}/${CI}`);
  expect(suspend?.headers()["if-match"]).toBe('"1"');
  expect(suspend?.postDataJSON()).toEqual({
    data: { type: "service-accounts", id: CI, attributes: { status: "suspended" } },
  });

  await page.getByRole("button", { name: "Reactivate" }).click();
  await expect(toasts(page).getByText("“ci” was reactivated.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Suspend" })).toBeVisible();
  expect(changes.at(-1)?.headers()["if-match"]).toBe('"2"');
  expect(changes.at(-1)?.postDataJSON()).toEqual({
    data: { type: "service-accounts", id: CI, attributes: { status: "active" } },
  });
});

test("deletes the account and returns to the list", async ({ page }) => {
  await openStory(page, "routes-service-account--suspended-service-account");
  await page.getByRole("button", { name: "Delete" }).click();
  await page
    .getByRole("alertdialog", { name: "Delete “nightly”?" })
    .getByRole("button", { name: "Delete" })
    .click();

  await expect(page.getByRole("heading", { level: 1, name: "Service Accounts" })).toBeVisible();
  expect(await pathnameOf(page)).toBe("/organization/service-accounts");
  const table = page.getByRole("table", { name: "Service accounts of Kestrel Logistics" });
  await expect(table.getByRole("link", { name: "ci", exact: true })).toBeVisible();
  await expect(table.getByRole("link", { name: "nightly", exact: true })).toHaveCount(0);
});

test("gives the account a role and never offers the member role", async ({ page }) => {
  const changes = recordChanges(page);
  await openStory(page, "routes-service-account--service-account");
  await expect(page.getByText("No roles given directly.")).toBeVisible();
  await page.getByRole("combobox", { name: "Role to add" }).click();
  const listbox = page.getByRole("listbox");
  await expect(listbox.getByRole("option", { name: "Admin", exact: true })).toBeVisible();
  await expect(listbox.getByRole("option", { name: "Member", exact: true })).toHaveCount(0);
  await listbox.getByRole("option", { name: "Admin", exact: true }).click();
  await page.getByRole("button", { name: "Add", exact: true }).first().click();

  await expect(page.getByRole("button", { name: "Remove Admin" })).toBeVisible();
  const added = changes.find(
    (request) => request.method() === "POST" && request.url().endsWith(`/${CI}/relationships/roles`),
  );
  expect(added?.postDataJSON()).toEqual({
    data: [{ type: "roles", id: "01900000-0002-7616-846d-696e00000000" }],
  });
});

test("hides what needs permissions the user does not hold", async ({ page }) => {
  await openStory(page, "routes-service-account--service-account-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "ci" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Suspend" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Client credentials" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Roles and permissions" })).toHaveCount(0);
  await expect(navigation(page).getByRole("link", { name: "Overview" })).toBeVisible();
  await expect(navigation(page).getByRole("link", { name: "Service Accounts" })).toHaveCount(0);
});

test("a member's console links to no service accounts", async ({ page }) => {
  await openStory(page, "routes-home--home-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Bob" })).toBeVisible();
  await expect(navigation(page).getByRole("link", { name: "Overview" })).toBeVisible();
  await expect(page.locator('a[href^="/organization/service-accounts"]')).toHaveCount(0);
});

test("speaks German", async ({ page }) => {
  await openStory(page, "routes-service-accounts--service-accounts-in-german");
  await expect(page.getByRole("heading", { level: 1, name: "Dienstkonten" })).toBeVisible();
  await expect(page.getByText("Gesperrt", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Dienstkonto erstellen" })).toBeVisible();
});
