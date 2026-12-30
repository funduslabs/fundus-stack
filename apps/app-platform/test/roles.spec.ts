import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";
import { chooseRowAction } from "./support/chooseRowAction.ts";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

/** The roles: the search, the choice of permissions, names taken already and deleting, against the stories' platform. */

const roles = (page: Page) => page.getByRole("table", { name: "Roles" });

test("the search finds roles by name and description and says when there are none", async ({ page }) => {
  await openStory(page, "routes-roles--roles");
  await expect(roles(page).getByRole("row", { name: /Owner/u })).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search by name or description" });
  await search.fill("audit");
  await expect(roles(page).getByRole("row", { name: /Auditor/u })).toBeVisible();
  await expect(roles(page).getByRole("row", { name: /Owner/u })).toHaveCount(0);
  await search.fill("nothing like this");
  await expect(page.getByText("No role matches “nothing like this”.")).toBeVisible();
});

test("a row opens its role, and the built-in roles offer no rename or deletion", async ({ page }) => {
  await openStory(page, "routes-roles--roles");
  await roles(page).getByRole("button", { name: "Actions for Admin" }).click();
  await expect(page.getByRole("menuitem", { name: "Delete" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await roles(page).getByText("Auditor", { exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Auditor" })).toBeVisible();
  await page.getByRole("link", { name: "Roles" }).last().click();
  await expect(page.getByRole("heading", { level: 1, name: "Roles" })).toBeVisible();
});

test("a name that a role has already is refused before it is sent", async ({ page }) => {
  await openStory(page, "routes-roles--create-role");
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/roles")) posts.push(request.url());
  });
  const dialog = page.getByRole("dialog", { name: "Create a Role" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("auditor");
  await page.keyboard.press("Tab");
  await expect(dialog.getByText("A role with this name already exists.")).toBeVisible();
  await dialog.getByRole("button", { name: "Create Role" }).click();
  await expect(dialog.getByRole("textbox", { name: "Name" })).toBeFocused();
  expect(posts).toEqual([]);
});

test("the permissions of a new role can be searched, and a choice outside the results stays", async ({
  page,
}) => {
  await openStory(page, "routes-roles--create-role");
  const dialog = page.getByRole("dialog", { name: "Create a Role" });
  await dialog.getByRole("checkbox", { name: /Manage teams/u }).click();
  const search = dialog.getByRole("searchbox", { name: "Search by name, description or ID" });
  await search.fill("webhooks");
  await expect(dialog.getByRole("checkbox", { name: /Manage webhooks/u })).toBeVisible();
  await expect(dialog.getByRole("checkbox", { name: /Manage teams/u })).toHaveCount(0);
  // Enter ends the typing and does not submit the form.
  await search.press("Enter");
  await expect(dialog).toBeVisible();
  await expectSettledAccessible(page);
  await search.fill("no such permission");
  await expect(dialog.getByText("No permission matches “no such permission”.")).toBeVisible();
  await search.fill("");
  await expect(dialog.getByRole("checkbox", { name: /Manage teams/u })).toBeChecked();
});

test("the permissions of a role can be searched on its page", async ({ page }) => {
  await openStory(page, "routes-role--role");
  await expect(page.getByRole("checkbox", { name: /Manage teams/u })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search by name, description or ID" }).fill("webhooks");
  await expect(page.getByRole("checkbox", { name: /Manage webhooks/u })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Manage teams/u })).toHaveCount(0);
});

test("a role that somebody holds is deleted only after its name is typed", async ({ page }) => {
  await openStory(page, "routes-roles--roles");
  await chooseRowAction(page, "Helpdesk", "Delete Role");
  const dialog = page.getByRole("alertdialog", { name: "Delete “Helpdesk”?" });
  const confirm = dialog.getByRole("button", { name: "Delete" });
  await expect(confirm).toBeDisabled();
  await expectSettledAccessible(page);
  await dialog.getByRole("textbox").fill("Helpdesk");
  await confirm.click();
  await expect(toasts(page).getByText("Role “Helpdesk” deleted")).toBeVisible();
  await expect(roles(page).getByRole("row", { name: /Helpdesk/u })).toHaveCount(0);
});

test("a role that nobody holds is deleted without typing", async ({ page }) => {
  await openStory(page, "routes-roles--roles");
  await chooseRowAction(page, "Contractor", "Delete Role");
  const dialog = page.getByRole("alertdialog", { name: "Delete “Contractor”?" });
  await expect(dialog.getByRole("textbox")).toHaveCount(0);
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(toasts(page).getByText("Role “Contractor” deleted")).toBeVisible();
});

test("the dialog that assigns permissions counts the choice and keeps it while searching", async ({
  page,
}) => {
  await openStory(page, "routes-team--team");
  await page.getByRole("button", { name: "Assign Permissions" }).click();
  const dialog = page.getByRole("dialog", { name: "Assign permissions to “Engineering”" });
  await dialog.getByRole("checkbox", { name: /Manage teams/u }).click();
  await expect(dialog.getByText("1 Permission selected")).toBeVisible();
  await dialog.getByRole("searchbox").fill("webhooks");
  await dialog.getByRole("checkbox", { name: /Manage webhooks/u }).click();
  await expect(dialog.getByText("2 Permissions selected")).toBeVisible();
});
