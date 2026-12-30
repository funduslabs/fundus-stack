import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/**
 * The organization's screens for teams, roles and permissions, against the
 * stories' in-memory platform: Engineering (with the subteam Web) holds
 * `notes.use` for its direct members, and
 * the owner Ada holds every permission of the catalogue but `notes.manage_notebooks`.
 */

const ORGANIZATION = "/api/platform/v1/organization";
const ENGINEERING = "01900000-0003-7656-8e67-000000000000";
const WEB = "01900000-0003-7776-8562-000000000000";
const MOBILE = "01900000-0003-76d6-8f62-696c65000000";

/** A write the page sent to the platform. */
interface Sent {
  readonly method: string;
  readonly path: string;
  readonly ifMatch: string | undefined;
  readonly idempotencyKey: string | undefined;
  readonly body: unknown;
}

/** Records every write the page sends below `/organization`, from now on. */
function recordWrites(page: Page): Sent[] {
  const sent: Sent[] = [];
  page.on("request", (request: Request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === "GET" || !pathname.startsWith(ORGANIZATION)) return;
    const headers = request.headers();
    sent.push({
      method: request.method(),
      path: pathname.slice(ORGANIZATION.length),
      ifMatch: headers["if-match"],
      idempotencyKey: headers["idempotency-key"],
      body: request.postData() === null ? undefined : request.postDataJSON(),
    });
  });
  return sent;
}

const sidebar = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("the organization's sidebar links to teams, roles and permissions for those who may read them", async ({
  page,
}) => {
  await openStory(page, "routes-teams--teams");
  await expect(page.getByRole("heading", { level: 1, name: "Teams" })).toBeVisible();
  await expect(sidebar(page).getByRole("link", { name: "Teams" })).toHaveAttribute(
    "href",
    "/organization/teams",
  );
  await expect(sidebar(page).getByRole("link", { name: "Roles" })).toHaveAttribute(
    "href",
    "/organization/roles",
  );
  await expect(sidebar(page).getByRole("link", { name: "Permissions" })).toHaveAttribute(
    "href",
    "/organization/permissions",
  );
});

test("a user without the permissions is offered none of the organization's screens", async ({ page }) => {
  await openStory(page, "routes-home--home-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Bob" })).toBeVisible();
  // The platform takes every permission away; a visible page checks access again.
  await page.evaluate(async () => {
    await fetch("/__story/access", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ permissions: [] }),
    });
  });
  const read = page.waitForResponse(
    (response) => new URL(response.url()).pathname === "/api/platform/v1/auth/me",
  );
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await read;
  // Only the secrets stay, for everybody: who sees which is decided per folder.
  await page.getByRole("button", { name: "Kestrel Logistics, organization" }).click();
  await expect(page.getByRole("menuitem")).toHaveText(["Secrets"]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "Teams" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Roles" })).toHaveCount(0);
});

test("the teams are a tree whose subteams show on demand", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  const teams = page.getByRole("list", { name: "Teams" });
  await expect(teams.getByRole("link", { name: "Engineering", exact: true })).toHaveAttribute(
    "href",
    `/organization/teams/${ENGINEERING}`,
  );
  await expect(page.getByRole("link", { name: "Web", exact: true })).toHaveCount(0);
  await teams.getByRole("button", { name: "4 Subteams: Engineering" }).click();
  const subteams = page.getByRole("list", { name: "Subteams of Engineering" });
  await expect(subteams.getByRole("link", { name: "Web", exact: true })).toHaveAttribute(
    "href",
    `/organization/teams/${WEB}`,
  );
});

test("an owner creates a team with an idempotency key and lands on its page", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  const sent = recordWrites(page);
  const reads: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (request.method() === "GET" && pathname.startsWith(ORGANIZATION))
      reads.push(pathname.slice(ORGANIZATION.length));
  });
  await page.getByRole("button", { name: "Create Team" }).click();
  const dialog = page.getByRole("dialog", { name: "Create a Team" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Platform");
  const created = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" && new URL(response.url()).pathname === `${ORGANIZATION}/teams`,
  );
  await dialog.getByRole("button", { name: "Create Team" }).click();
  const { data } = (await (await created).json()) as { data: { id: string } };

  // The page of the new team, which reads its members.
  await expect(page.getByRole("heading", { level: 1, name: "Platform" })).toBeVisible();
  await expect(page.getByText("No members yet")).toBeVisible();
  expect(reads).toContain(`/teams/${data.id}/relationships/members`);
  await expect(dialog).toBeHidden();
  const posts = sent.filter((write) => write.method === "POST" && write.path === "/teams");
  expect(posts.map((write) => write.body)).toEqual([
    { data: { type: "teams", attributes: { name: "Platform", description: "" } } },
  ]);
  expect(posts[0]?.idempotencyKey).toBeTruthy();
});

test("editing a team sends the version it read", async ({ page }) => {
  await openStory(page, "routes-team--team");
  const sent = recordWrites(page);
  await page.getByRole("button", { name: "Edit" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit “Engineering”" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("R&D");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "R&D" })).toBeVisible();
  const patches = sent.filter((write) => write.method === "PATCH");
  expect(patches.map(({ path, ifMatch }) => ({ path, ifMatch }))).toEqual([
    { path: `/teams/${ENGINEERING}`, ifMatch: '"1"' },
  ]);
});

test("an owner adds a member and gives the team a permission with its subteams", async ({ page }) => {
  await openStory(page, "routes-team--team");
  const sent = recordWrites(page);

  await page.getByRole("button", { name: "Add Members" }).click();
  let dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox", { name: "Members" }).fill("Grace");
  await page.getByRole("option", { name: /Grace Wong/u }).click();
  // The suggestions stay open for the next choice and leave the button free.
  await expect(page.getByRole("listbox", { name: "Members" })).toBeVisible();
  await dialog.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("1 member added to “Engineering”", { exact: true })).toBeVisible();
  await expect(page.getByRole("table", { name: "Members" }).getByText("Grace Wong")).toBeVisible();
  const added = sent.find(
    (write) => write.method === "POST" && write.path.endsWith("/relationships/members"),
  );
  expect(added?.path).toBe(`/teams/${ENGINEERING}/relationships/members`);
  expect(added?.body).toEqual({ data: [{ type: "users", id: expect.any(String) }] });

  await page.getByRole("button", { name: "Assign Permissions" }).click();
  dialog = page.getByRole("dialog", { name: "Assign permissions to “Engineering”" });
  await dialog.getByRole("checkbox", { name: /Manage webhooks/u }).click();
  await dialog.getByRole("switch", { name: /Include subteams/u }).click();
  await dialog.getByRole("button", { name: "Assign" }).click();
  await expect(page.getByText("1 permission assigned", { exact: true })).toBeVisible();
  const permissions = page.getByRole("table", { name: "Permissions" });
  await expect(
    permissions.getByRole("row", { name: /Manage webhooks.*Members and Subteams/u }),
  ).toBeVisible();
  const given = sent.find(
    (write) => write.method === "POST" && write.path.endsWith("/relationships/permissions"),
  );
  expect(given).toMatchObject({
    path: `/teams/${ENGINEERING}/relationships/permissions`,
    body: {
      data: [{ type: "permissions", id: "platform.manage_webhooks", meta: { shouldIncludeSubteams: true } }],
    },
  });
});

test("the refusal of a permission the user does not hold shows in the dialog", async ({ page }) => {
  await openStory(page, "routes-team--team");
  await page.getByRole("button", { name: "Assign Permissions" }).click();
  const dialog = page.getByRole("dialog", { name: "Assign permissions to “Engineering”" });
  await dialog.getByRole("checkbox", { name: /Manage notebooks/u }).click();
  await dialog.getByRole("button", { name: "Assign" }).click();
  await expect(dialog.getByRole("alert")).toContainText("You can only give access that you hold yourself.");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("table", { name: "Permissions" }).getByText("Manage notebooks")).toHaveCount(0);
});

test("a member who may only read sees the team's access but no way to change it", async ({ page }) => {
  await openStory(page, "routes-team--team-as-viewer");
  await expect(page.getByRole("heading", { level: 1, name: "Engineering" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Permissions" })).toBeVisible();
  await expect(page.getByText("Given directly. The permissions add to those of the roles.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Assign Permissions" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Assign Roles" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add Members" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Actions for/u })).toHaveCount(0);
});

test("a team that does not exist is a page that is not found", async ({ page }) => {
  await openStory(page, "routes-team--team-not-found");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
});

test("the team's page speaks German", async ({ page }) => {
  await openStory(page, "routes-team--team-in-german");
  await expect(page.getByRole("button", { name: "Mitglieder hinzufügen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Berechtigungen vergeben" })).toBeVisible();
});

test("the team's page and its dialog to assign permissions are accessible", async ({ page }) => {
  await openStory(page, "routes-team--team");
  await expect(page.getByRole("table", { name: "Permissions" })).toBeVisible();
  await expectSettledAccessible(page);
  await page.getByRole("button", { name: "Assign Permissions" }).click();
  await expect(page.getByRole("dialog").getByRole("checkbox", { name: /Use Notes/u })).toBeVisible();
  await expectSettledAccessible(page);
});

test("the built-in roles come first, owner, admin, member", async ({ page }) => {
  await openStory(page, "routes-roles--roles");
  const rows = page.getByRole("table", { name: "Roles" }).getByRole("row");
  await expect(rows.nth(1)).toContainText("Owner");
  await expect(rows.nth(2)).toContainText("Admin");
  await expect(rows.nth(3)).toContainText("Member");
});

test("the permissions are grouped by the platform and by product", async ({ page }) => {
  await openStory(page, "routes-permissions--permissions");
  await expect(page.getByRole("table", { name: "Platform" })).toBeVisible();
  await page
    .getByRole("table", { name: "Notes" })
    .getByRole("cell", { name: /Use Notes/u })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Use Notes" })).toBeVisible();
});

test("a role's permissions are saved as a whole set with the version it read", async ({ page }) => {
  await openStory(page, "routes-role--role");
  const sent = recordWrites(page);
  await page.getByRole("checkbox", { name: /Manage teams/u }).click();
  await page.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByText("Permissions of “Auditor” saved", { exact: true })).toBeVisible();
  const patches = sent.filter((write) => write.method === "PATCH");
  expect(patches).toHaveLength(1);
  expect(patches[0]).toMatchObject({
    path: "/roles/01900000-0002-7617-8564-69746f720000",
    ifMatch: '"1"',
    body: {
      data: {
        relationships: {
          permissions: {
            data: [
              { type: "permissions", id: "platform.view_directory" },
              { type: "permissions", id: "platform.view_access" },
              { type: "permissions", id: "platform.manage_teams" },
            ],
          },
        },
      },
    },
  });
});

test("a permission's page gives it to teams and leaves a team that holds it meanwhile as it is", async ({
  page,
}) => {
  await openStory(page, "routes-permission--permission");
  await page.getByRole("button", { name: "Assign" }).click();
  const dialog = page.getByRole("dialog", { name: "Assign “Use Notes”" });
  await dialog.getByRole("radio", { name: "Teams" }).click();
  // Engineering holds it already and cannot be chosen.
  await expect(dialog.getByRole("checkbox", { name: "Engineering", exact: true })).toBeDisabled();
  await dialog.getByRole("checkbox", { name: "Web", exact: true }).click();
  await dialog.getByRole("checkbox", { name: "Mobile", exact: true }).click();
  // Meanwhile someone else gives it to Web with its subteams, which must not be narrowed.
  await page.evaluate(async (path) => {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/vnd.api+json" },
      body: JSON.stringify({
        data: [{ type: "permissions", id: "notes.use", meta: { shouldIncludeSubteams: true } }],
      }),
    });
    if (!response.ok) throw new Error(`The platform answered ${response.status}.`);
  }, `${ORGANIZATION}/teams/${WEB}/relationships/permissions`);
  const sent = recordWrites(page);
  await dialog.getByRole("button", { name: "Assign" }).click();
  // The batch is done when the dialog closes.
  await expect(dialog).toBeHidden();
  await expect(page.getByText("1 already held it and was left as it is.", { exact: true })).toBeVisible();

  expect(sent.filter((write) => write.method === "POST")).toEqual([
    expect.objectContaining({
      path: `/teams/${MOBILE}/relationships/permissions`,
      body: { data: [{ type: "permissions", id: "notes.use", meta: { shouldIncludeSubteams: false } }] },
    }),
  ]);
  expect(sent.some((write) => write.path.includes(WEB))).toBe(false);
  const assignees = page.getByRole("table", { name: "Assigned To" });
  await expect(assignees.getByRole("row", { name: /Web.*Members and Subteams/u })).toBeVisible();
  await expect(assignees.getByRole("row", { name: /Mobile.*Direct Members/u })).toBeVisible();
});
