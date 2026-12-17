import type { Page } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";

/** The texts of the options on screen, label and description run together. */
const options = (page: Page) => page.getByRole("option");

test.describe("CommandMenu", () => {
  test("lists the groups under their headings, named by its title", async ({ page }) => {
    await openStory(page, "overlays-commandmenu--open");
    await expect(page.getByRole("dialog", { name: "Command menu" })).toBeVisible();
    await expect(page.getByRole("group", { name: "Actions" })).toBeVisible();
    await expect(options(page)).toHaveText([
      "Invite user",
      "Create team",
      "Create webhook",
      "HomeGH",
      "UsersGU",
      "Roles",
      "NotebooksNotes",
      "RegionsZürich, São Paulo",
    ]);
  });

  test("filters by the starts of words in label and description and by whole keywords, ignoring case and diacritics", async ({
    page,
  }) => {
    await openStory(page, "overlays-commandmenu--open");
    const input = page.getByRole("combobox");
    await input.fill("REGIONS SAO");
    await expect(options(page)).toHaveText(["RegionsZürich, São Paulo"]);
    await input.fill("zurich");
    await expect(options(page)).toHaveText(["RegionsZürich, São Paulo"]);
    await input.fill("add");
    await expect(options(page)).toHaveText(["Invite user"]);
    await expect(page.getByRole("group", { name: "Go to" })).toHaveCount(0);
    // Neither the start of a keyword nor the middle of a word.
    await input.fill("ad");
    await expect(options(page)).toHaveCount(0);
    await input.fill("ser");
    await expect(options(page)).toHaveCount(0);
    await input.fill("inv");
    await expect(options(page)).toHaveText(["Invite user"]);
    await input.fill("xyz");
    await expect(page.getByText("No results.")).toHaveCount(2);
  });

  test("shows the items of groups that do not filter as they are", async ({ page }) => {
    await openStory(page, "overlays-commandmenu--with-search-results");
    await expect(options(page)).toHaveText(["Ada Lovelaceada@acme.example", "Alan Turingalan@acme.example"]);
  });

  test("says it is searching instead of finding nothing while loading", async ({ page }) => {
    await openStory(page, "overlays-commandmenu--searching");
    await expect(page.getByText("No results.")).toHaveCount(0);
    await expect(page.getByRole("status")).toContainText("Searching…");
  });

  test("moves the selection with the arrow keys, wrapping around", async ({ page }) => {
    await openStory(page, "overlays-commandmenu--open");
    const selected = page.getByRole("option", { selected: true });
    const input = page.getByRole("combobox");
    await expect(selected).toHaveText("Invite user");
    await input.press("ArrowDown");
    await expect(selected).toHaveText("Create team");
    await input.press("ArrowUp");
    await input.press("ArrowUp");
    await expect(selected).toHaveText("RegionsZürich, São Paulo");
  });

  test("closes, clears the search and then runs the item chosen with the keyboard", async ({ page }) => {
    await openStory(page, "overlays-commandmenutrigger--with-menu");
    await page.getByRole("button", { name: "Search or run a command" }).click();
    const input = page.getByRole("combobox");
    await input.fill("users");
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("status")).toHaveText("Went to users");
    await page.getByRole("button", { name: "Search or run a command" }).click();
    await expect(page.getByRole("combobox")).toHaveValue("");
  });
});

test.describe("useCommandMenuShortcut", () => {
  test("toggles the menu with Ctrl+K and ⌘K, but not with other keys", async ({ page }) => {
    await openStory(page, "overlays-commandmenutrigger--with-menu");
    await page.keyboard.press("Control+K");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Meta+K");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.keyboard.press("K");
    await page.keyboard.press("Control+Shift+K");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

test.describe("CommandMenuTrigger", () => {
  test("names the button by its label, announces the dialog and shows the platform's keys", async ({
    page,
  }) => {
    await openStory(page, "overlays-commandmenutrigger--default");
    const button = page.getByRole("button", { name: "Search or run a command" });
    await expect(button).toHaveAttribute("aria-haspopup", "dialog");
    await expect(button).toHaveAttribute("aria-keyshortcuts", /^(?:Meta|Control)\+K$/u);
    // The keys are drawn as generated content, so the button's text is only its label (WCAG 2.5.3).
    const keys = await button
      .locator("[data-key]")
      .evaluateAll((nodes) => nodes.map((node) => node.dataset["key"]));
    expect(keys).toEqual([expect.stringMatching(/^(?:⌘|Ctrl)$/u), "K"]);
    await expect(button).toHaveText("Search or run a command");
  });
});
