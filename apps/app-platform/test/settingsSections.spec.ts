import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page } from "playwright/test";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

/** The sections of the organization's settings in the sidebar, and what a click on them does to the page. */

const sidebar = (page: Page) => page.getByRole("navigation", { name: "Main" });

test("the sidebar leads to the sections, and the page shows the one of its address", async ({ page }) => {
  await openStory(page, "routes-organization-settings--organization-settings-at-sign-in");
  await expect(page.getByRole("heading", { name: "Sign-in" })).toBeInViewport();
  await expect(sidebar(page).getByRole("link", { name: "Sign-in" })).toHaveAttribute(
    "href",
    "/organization/settings/sign-in",
  );
  await expectSettledAccessible(page);
  await sidebar(page).getByRole("link", { name: "General" }).click();
  await expect(page.getByRole("heading", { name: "General" })).toBeInViewport();
});

test("another section is the same page: unsaved changes stay and nothing is asked", async ({ page }) => {
  await openStory(page, "routes-organization-settings--organization-settings");
  const name = page.getByRole("textbox", { name: "Name" });
  await name.fill("Kestrel Group");
  await sidebar(page).getByRole("link", { name: "Sign-in" }).click();
  await expect(page.getByRole("heading", { name: "Sign-in" })).toBeInViewport();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expect(name).toHaveValue("Kestrel Group");
  // Another page still asks.
  await sidebar(page).getByRole("link", { name: "Teams" }).click();
  await expect(page.getByRole("alertdialog", { name: "Save Your Changes?" })).toBeVisible();
});
