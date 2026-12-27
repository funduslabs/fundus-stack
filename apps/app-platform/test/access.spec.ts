import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";
import { ADMIN, MEMBER } from "./fixtures/platformFixtures.ts";
import type { StoryAccess } from "./fixtures/storyAccess.ts";

/**
 * The console checks the user's access while it is open (`watchHostAccess`):
 * every minute, when the page becomes visible and on access events. The
 * stories' control `POST /__story/access` changes what the platform answers.
 */

const WITHOUT_NOTES = ADMIN.permissions.filter((permission) => permission !== "notes.use");
const MODULES_CHANGED = "The modules of your organization changed. Reload the page to use them.";

/** Changes the session the story's platform answers, and announces `announce` as an event. */
async function changeAccess(
  page: Page,
  change: Partial<Omit<StoryAccess, "modules">> & { modules?: string[]; announce?: string },
): Promise<void> {
  await page.evaluate(async (body) => {
    const response = await fetch("/__story/access", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`The story's access control answered ${response.status}.`);
  }, change);
}

/** Makes the page visible again, which checks access, and waits for the check's read of the session. */
async function becomeVisible(page: Page): Promise<void> {
  const read = page.waitForResponse(
    (response) => new URL(response.url()).pathname === "/api/platform/v1/auth/me",
  );
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await read;
}

/** How often the console started again. */
const restarts = (page: Page): Promise<number> =>
  page.evaluate(() => Number(Reflect.get(window, "storyRestarts") ?? 0));

/** Opens the sample module's notebooks as the owner. */
async function openNotebooks(page: Page): Promise<void> {
  await openStory(page, "routes-module-pages--sample-product-notebooks");
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible();
}

const notebooksLink = (page: Page) =>
  page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Notebooks" });

test("changed permissions update the navigation and the page in place, without starting again", async ({
  page,
}) => {
  await openNotebooks(page);
  await becomeVisible(page);
  await expect(notebooksLink(page)).toBeVisible();

  await changeAccess(page, { permissions: WITHOUT_NOTES });
  await becomeVisible(page);
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  await expect(notebooksLink(page)).toHaveCount(0);

  // An access event checks at once.
  await changeAccess(page, { permissions: [...ADMIN.permissions], announce: "platform.permission.assigned" });
  await expect(notebooksLink(page)).toBeVisible();
  expect(await restarts(page)).toBe(0);
  await expect(page.getByText(MODULES_CHANGED)).toHaveCount(0);
});

test("an event that arrives during a check checks once more", async ({ page }) => {
  await openNotebooks(page);
  // The check this event starts reads the permissions before the change and answers late.
  await changeAccess(page, { delayMs: 1500, announce: "platform.role.updated" });
  await changeAccess(page, { permissions: WITHOUT_NOTES, delayMs: 0, announce: "platform.role.updated" });
  await expect(notebooksLink(page)).toHaveCount(0);
  expect(await restarts(page)).toBe(0);
});

test("access is checked every minute, and a stalled check does not block the next", async ({ page }) => {
  await page.clock.install();
  await openNotebooks(page);
  await changeAccess(page, { stalled: true });
  await page.clock.fastForward(60_000);
  await changeAccess(page, { stalled: false, permissions: WITHOUT_NOTES });
  await expect(notebooksLink(page)).toBeVisible();
  await page.clock.fastForward(60_000);
  await expect(notebooksLink(page)).toHaveCount(0);
  expect(await restarts(page)).toBe(0);
});

test("a changed list of modules offers to start again, once", async ({ page }) => {
  await openNotebooks(page);
  await changeAccess(page, { modules: ["notes", "mcp-gateway", "connector", "legacy", "x-invoices"] });
  await becomeVisible(page);
  await changeAccess(page, { modules: ["notes"] });
  await becomeVisible(page);
  const hint = page.getByText(MODULES_CHANGED);
  await expect(hint).toHaveCount(1);
  expect(await restarts(page)).toBe(0);
  await page.getByRole("button", { name: "Reload" }).click();
  expect(await restarts(page)).toBe(1);
});

test("withdrawn permissions apply even when the modules cannot be read", async ({ page }) => {
  await openNotebooks(page);
  await changeAccess(page, { permissions: WITHOUT_NOTES, modulesFailure: 503 });
  await becomeVisible(page);
  await expect(notebooksLink(page)).toHaveCount(0);
  await expect(page.getByText(MODULES_CHANGED)).toHaveCount(0);
  expect(await restarts(page)).toBe(0);
});

test("an unreachable platform does not start the console again, an ended session does, once", async ({
  page,
}) => {
  await openNotebooks(page);
  await changeAccess(page, { failure: 503 });
  await becomeVisible(page);
  expect(await restarts(page)).toBe(0);
  await changeAccess(page, { failure: 401 });
  await becomeVisible(page);
  await expect.poll(() => restarts(page)).toBe(1);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await page.waitForTimeout(200);
  expect(await restarts(page)).toBe(1);
});

test("a tenant that is gone starts the console again", async ({ page }) => {
  await openNotebooks(page);
  await changeAccess(page, { failure: 404 });
  await becomeVisible(page);
  await expect.poll(() => restarts(page)).toBe(1);
});

test("another user signed in in the same browser starts the console again", async ({ page }) => {
  await openNotebooks(page);
  await changeAccess(page, { userId: MEMBER.userId });
  await becomeVisible(page);
  await expect.poll(() => restarts(page)).toBe(1);
  await expect(notebooksLink(page)).toBeVisible();
});
