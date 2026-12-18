import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";

/** The console works: the overview, the sample module's card and one of its pages. */
async function expectHostWorks(page: Page) {
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  await page.getByRole("link", { name: "Open Notes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible();
}

test("a module that never answers does not keep the console from starting", async ({ page }) => {
  await openStory(page, "routes-home--module-never-answers");
  // The loading screen waits at most 3 s for the modules.
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible({ timeout: 5000 });
  await expect(page.getByRole("link", { name: "Open Silent" })).toHaveCount(0);
  await expectHostWorks(page);
});

test("a module that never answers, opened by its address, is unavailable after 10 s", async ({ page }) => {
  test.slow();
  await openStory(page, "routes-module-status--module-never-answers-opened");
  await expect(page.getByRole("heading", { level: 1, name: "Silent is unavailable" })).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
  await expectAccessible(page);
});

test("a module that arrives after 3 s joins the running console", async ({ page }) => {
  await openStory(page, "routes-home--module-arrives-late");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible({ timeout: 5000 });
  const late = page.getByRole("link", { name: "Open Late" });
  await expect(late).toBeVisible({ timeout: 10_000 });
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Late servers" }),
  ).toBeVisible();
  await late.click();
  await expect(page.getByRole("heading", { level: 1, name: "Servers" })).toBeVisible();
});

test("a defective module is off and its address says so, while the others work", async ({ page }) => {
  await openStory(page, "routes-module-status--defective-module");
  await expect(page.getByRole("heading", { level: 1, name: "Broken cannot be shown" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page.getByRole("link", { name: "Open Broken" })).toHaveCount(0);
  await expectHostWorks(page);
});

test("an unavailable module opened by its address says so, while the others work", async ({ page }) => {
  await openStory(page, "routes-module-status--unavailable-module");
  await expect(page.getByRole("heading", { level: 1, name: "Legacy is unavailable" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expectHostWorks(page);
});

test("of two plugins for an extension point that takes one, the first registered is used", async ({
  page,
}) => {
  await openStory(page, "routes-module-pages--extension-point-conflict");
  await expect(page.getByRole("heading", { level: 1, name: "Notebooks" })).toBeVisible();
  await expect(page.getByText("Banner of Banner A")).toBeVisible();
  await expect(page.getByText("Banner of Banner B")).toHaveCount(0);
  await expect(page.getByRole("table", { name: "Notebooks" })).toBeVisible();
});

test("a plugin whose file is gone after an update offers to reload, while the others work", async ({
  page,
}) => {
  await openStory(page, "routes-home--missing-file-after-update");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome, Ada" })).toBeVisible();
  await expect(page.getByText("This part could not be shown.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Reload" })).toBeVisible();
  await expect(page.getByText("Recent notes")).toBeVisible();
  await expectAccessible(page);
  await expectHostWorks(page);
});
