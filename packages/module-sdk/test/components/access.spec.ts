import { expect, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

test.describe("PrincipalPicker", () => {
  test("keeps the choice while the kind and the search change", async ({ page }) => {
    await openStory(page, "access-principalpicker--default");
    await page.getByRole("checkbox", { name: "Amara Okafor" }).check();
    await page.getByRole("searchbox", { name: "Search" }).fill("luk");
    await expect(page.getByRole("checkbox")).toHaveCount(1);
    await page.getByRole("searchbox", { name: "Search" }).fill("");
    await page.getByRole("radio", { name: "Teams" }).click();
    await expect(page.getByRole("checkbox")).toHaveCount(1);
    await page.getByRole("checkbox", { name: "Platform" }).check();
    await page.getByRole("radio", { name: "Users" }).click();
    await expect(page.getByRole("checkbox", { name: "Amara Okafor" })).toBeChecked();
    expect(await storyArgCalls(page, "onSelectedChange")).toHaveLength(2);
  });

  test("shows who has it already as chosen and disabled", async ({ page }) => {
    await openStory(page, "access-principalpicker--with-excluded");
    const excluded = page.getByRole("checkbox", { name: "Amara Okafor" });
    await expect(excluded).toBeChecked();
    await expect(excluded).toBeDisabled();
  });

  test("offers no switch for one kind", async ({ page }) => {
    await openStory(page, "access-principalpicker--one-kind");
    await expect(page.getByRole("radio")).toHaveCount(0);
  });

  test("reads more, and tries again after a failure", async ({ page }) => {
    await openStory(page, "access-principalpicker--with-more");
    await page.getByRole("button", { name: "Load More" }).click();
    expect(await storyArgCalls(page, "onLoadMore")).toHaveLength(1);
    await openStory(page, "access-principalpicker--failed");
    await expect(page.getByText("You may not list users.")).toBeVisible();
    await page.getByRole("button", { name: "Try Again" }).click();
    expect(await storyArgCalls(page, "onRetry")).toHaveLength(1);
  });
});

test.describe("AssignmentEditor", () => {
  test("adds the chosen option and takes an item away", async ({ page }) => {
    await openStory(page, "access-assignmenteditor--default");
    const add = page.getByRole("button", { name: "Add" });
    await add.click();
    await expect(page.getByText("Choose an entry to add.")).toBeVisible();
    expect(await storyArgCalls(page, "onAdd")).toEqual([]);
    await page.getByRole("combobox", { name: "Permission to add" }).click();
    await page.getByRole("option", { name: /Manage teams/u }).click();
    await add.click();
    expect(await storyArgCalls(page, "onAdd")).toEqual([["platform.manage_teams"]]);
    await page.getByRole("button", { name: "Remove Use notes" }).click();
    expect(await storyArgCalls(page, "onRemove")).toEqual([
      [{ id: "notes.use", label: "Use notes", code: "notes.use" }],
    ]);
  });

  test("only shows what is given without the right to change it", async ({ page }) => {
    await openStory(page, "access-assignmenteditor--read-only");
    await expect(page.getByRole("row")).toHaveCount(3);
    await expect(page.getByRole("button")).toHaveCount(0);
  });

  test("lists principals as links and keeps what is inherited", async ({ page }) => {
    await openStory(page, "access-assignmenteditor--principals");
    await expect(page.getByRole("link", { name: "Platform" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Remove Amara Okafor" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Remove Platform" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Give access" })).toBeVisible();
  });
});
