import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page, Request } from "playwright/test";
import { chooseRowAction } from "./support/chooseRowAction.ts";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

/**
 * The tree of the teams: its members, the drawer beside it and moving teams and members, against the stories'
 * in-memory platform. Engineering has four subteams and the members Ada and Bob; a directory maintains Sales.
 */

const ENGINEERING = "01900000-0003-7656-8e67-000000000000";
const OPERATIONS = "01900000-0003-76f7-8073-000000000000";
const PEOPLE = "01900000-0003-7706-856f-706c65000000";
const FINANCE = "01900000-0003-7666-896e-616e63650000";
const BOB = "01900000-0000-7626-8f62-000000000000";

const tree = (page: Page): Locator => page.getByRole("list", { name: "Teams", exact: true });

/** The item of a team in the tree, with everything below it. */
const item = (page: Page, id: string): Locator => page.locator(`[data-team="${id}"]`);

/** The row of a team or member, which a drag takes hold of. */
const row = (scope: Locator, name: string): Locator =>
  scope.locator("[draggable=true]").filter({ has: scope.page().getByRole("link", { name, exact: true }) });

/** Opens the teams with their members switched on and Engineering open. */
async function openMembersOfEngineering(page: Page): Promise<Locator> {
  await openStory(page, "routes-teams--teams");
  await page.getByRole("switch", { name: "Also Show Members" }).click();
  await tree(page).getByRole("button", { name: "4 Subteams and 2 Members: Engineering" }).click();
  const members = page.getByRole("list", { name: "Members of Engineering" });
  await expect(members.getByRole("link", { name: "Bob", exact: true })).toBeVisible();
  return members;
}

/** The request the page sends next with this method to a path that ends like this. */
const requestTo = (page: Page, method: string, end: string): Promise<Request> =>
  page.waitForRequest(
    (request) => request.method() === method && new URL(request.url()).pathname.endsWith(end),
  );

test("the switch adds the members to the tree, and the browser remembers it", async ({ page }) => {
  await openMembersOfEngineering(page);
  await expect(page.getByRole("searchbox", { name: "Search teams and members" })).toBeVisible();
  await expectSettledAccessible(page);
  const stored = await page.evaluate(() =>
    Object.entries(localStorage).filter(([key]) => key.startsWith("fundus.teams.showMembers.")),
  );
  expect(stored).toHaveLength(1);

  await page.getByRole("switch", { name: "Also Show Members" }).click();
  await expect(page.getByRole("list", { name: "Members of Engineering" })).toHaveCount(0);
  await expect(page.getByRole("searchbox", { name: "Search teams", exact: true })).toBeVisible();
});

test("a search with members finds a team by the name of a member", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  await page.getByRole("switch", { name: "Also Show Members" }).click();
  await page.getByRole("searchbox", { name: "Search teams and members" }).fill("Bob");
  await expect(tree(page).getByRole("link", { name: "Engineering", exact: true })).toBeVisible();
  await expect(tree(page).getByRole("link", { name: "Bob", exact: true }).first()).toBeVisible();
  await expect(tree(page).getByRole("link", { name: "Finance", exact: true })).toHaveCount(0);
});

test("a click opens a team in the drawer, a member in its place, and an arrow leads back", async ({
  page,
}) => {
  await openMembersOfEngineering(page);
  await tree(page).getByRole("link", { name: "Engineering", exact: true }).click();
  const team = page.getByRole("dialog", { name: "Engineering" });
  await expect(team.getByRole("table", { name: "Members" })).toBeVisible();
  await expect(team.getByRole("link", { name: "Open Full Page" })).toHaveAttribute(
    "href",
    `/organization/teams/${ENGINEERING}`,
  );
  await expectSettledAccessible(page);

  await team.getByRole("table", { name: "Members" }).getByRole("cell", { name: /^Bob/u }).click();
  const member = page.getByRole("dialog", { name: "Bob" });
  await expect(member).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
  await member.getByRole("button", { name: "Back to Team" }).click();
  await expect(team).toBeVisible();
  // The tree stays usable beside the drawer.
  await tree(page).getByRole("link", { name: "Finance", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Finance" })).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a link opens the drawer at a member, with the way back to the team", async ({ page }) => {
  await openStory(page, "routes-teams--teams-with-member-of-open-team");
  const member = page.getByRole("dialog", { name: "Bob" });
  await expect(member.getByRole("button", { name: "Deactivate" })).toBeVisible();
  await member.getByRole("button", { name: "Back to Team" }).click();
  await expect(page.getByRole("dialog", { name: "Engineering" })).toBeVisible();
});

test("a team dropped on another moves below it once that is confirmed", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  await row(tree(page), "Finance").dragTo(row(tree(page), "People"));
  const dialog = page.getByRole("dialog", { name: "Move “Finance”" });
  await expect(dialog.getByRole("combobox", { name: "Parent Team" })).toHaveText("People");
  const patch = requestTo(page, "PATCH", `/teams/${FINANCE}`);
  await dialog.getByRole("button", { name: "Move" }).click();
  expect((await patch).postDataJSON().data.relationships.parent.data).toEqual({ type: "teams", id: PEOPLE });
  expect((await patch).headers()["if-match"]).toBe('"1"');
  await expect(toasts(page).getByText("Team “Finance” moved")).toBeVisible();
  await expect(item(page, PEOPLE).getByRole("button", { name: /^1 Subteam.*: People$/u })).toBeVisible();
});

test("a drag that is not confirmed moves nothing", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET" && request.url().includes("/organization/teams"))
      writes.push(request.url());
  });
  await row(tree(page), "Finance").dragTo(row(tree(page), "People"));
  const dialog = page.getByRole("dialog", { name: "Move “Finance”" });
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  expect(writes).toEqual([]);
});

test("a member dropped on another team moves there in one request", async ({ page }) => {
  // Both rows in view: Playwright scrolls to the target after it pressed the mouse, and then no drag starts.
  await page.setViewportSize({ width: 1280, height: 1400 });
  const members = await openMembersOfEngineering(page);
  await row(members, "Bob").dragTo(row(tree(page), "Operations"));
  const dialog = page.getByRole("dialog", { name: "Move “Bob”" });
  await expect(dialog.getByRole("combobox", { name: "New Team" })).toHaveText("Operations");
  const post = requestTo(page, "POST", `/teams/${ENGINEERING}/move-members`);
  await dialog.getByRole("button", { name: "Move" }).click();
  expect((await post).postDataJSON().data.relationships).toEqual({
    target: { data: { type: "teams", id: OPERATIONS } },
    members: { data: [{ type: "users", id: BOB }] },
  });
  await expect(toasts(page).getByText("“Bob” moved to “Operations”")).toBeVisible();
  await expect(members.getByRole("link", { name: "Bob", exact: true })).toHaveCount(0);
});

test("the menu of a member moves them without a drag", async ({ page }) => {
  const members = await openMembersOfEngineering(page);
  await members.getByRole("button", { name: "Actions for Bob" }).click();
  await page.getByRole("menuitem", { name: "Move to Team" }).click();
  const dialog = page.getByRole("dialog", { name: "Move “Bob”" });
  const team = dialog.getByRole("combobox", { name: "New Team" });
  await dialog.getByRole("button", { name: "Move" }).click();
  await expect(team).toHaveAttribute("aria-invalid", "true");
  await team.click();
  await page.getByRole("option", { name: "Finance", exact: true }).click();
  await dialog.getByRole("button", { name: "Move" }).click();
  await expect(toasts(page).getByText("“Bob” moved to “Finance”")).toBeVisible();
});

test("a right click on a team offers the same actions as its menu", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  await row(tree(page), "Finance").click({ button: "right" });
  await expect(page.getByRole("menuitem")).toHaveText([
    "Add Member",
    "Create Subteam",
    "Edit",
    "Move to Team",
    "Delete Team",
  ]);
  await page.keyboard.press("Escape");
  await chooseRowAction(page, "Finance", "Add Member");
  await expect(page.getByRole("dialog", { name: "Add Members to “Finance”" })).toBeVisible();
});

test("a team from the company's directory is marked as synced", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  await expect(row(tree(page), "Sales").getByText("Synced", { exact: true })).toBeVisible();
  await expect(row(tree(page), "Finance").getByText("Synced", { exact: true })).toHaveCount(0);
  await row(tree(page), "Sales").getByText("Synced", { exact: true }).hover();
  await expect(page.getByRole("tooltip")).toContainText("comes from your company's directory");
});

test("the tags of a team list what they count", async ({ page }) => {
  await openStory(page, "routes-teams--teams");
  await row(tree(page), "Engineering").getByRole("button", { name: "2 Members" }).hover();
  await expect(page.getByText("Bob", { exact: true })).toBeVisible();
});

test("a new team starts with a parent, members and roles", async ({ page }) => {
  await openStory(page, "routes-teams--create-team");
  const dialog = page.getByRole("dialog", { name: "Create a Team" });
  await dialog.getByRole("combobox", { name: "Parent Team" }).click();
  await page.getByRole("option", { name: "Engineering", exact: true }).click();
  // What the new team gets from the teams above it.
  await expect(dialog.getByText("Auditor")).toBeVisible();
  await dialog.getByRole("textbox", { name: "Name" }).fill("Design");
  await dialog.getByRole("combobox", { name: "Members" }).fill("Bob");
  await page.getByRole("option", { name: /^Bob/u }).click();
  await dialog.getByRole("combobox", { name: "Roles" }).fill("Helpdesk");
  await page.getByRole("option", { name: /^Helpdesk/u }).click();
  await expectSettledAccessible(page);
  const created = requestTo(page, "POST", "/organization/teams");
  const member = requestTo(page, "POST", "/relationships/members");
  const role = requestTo(page, "POST", "/relationships/roles");
  await dialog.getByRole("button", { name: "Create Team" }).click();
  expect((await created).postDataJSON().data.relationships.parent.data).toEqual({
    type: "teams",
    id: ENGINEERING,
  });
  expect((await member).postDataJSON().data).toEqual([{ type: "users", id: BOB }]);
  expect((await role).postDataJSON().data).toHaveLength(1);
  await expect(page.getByRole("heading", { level: 1, name: "Design" })).toBeVisible();
});
