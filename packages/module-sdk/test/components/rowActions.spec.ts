import { expect, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

test("the button of a row opens its actions, the dangerous one last", async ({ page }) => {
  await openStory(page, "data-display-datatable--with-row-actions");
  const row = page.getByRole("row").nth(1);

  await row.getByRole("button", { name: /^Actions for /u }).click();

  await expect(page.getByRole("menuitem")).toHaveText(["Restart", "Delete Server"]);
  await expect(page.getByRole("separator")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(await storyArgCalls(page, "onRowClick")).toEqual([]);
});

test("a right click on a row opens the same menu without opening the row", async ({ page }) => {
  await openStory(page, "data-display-datatable--with-row-actions");

  await page.getByRole("row").nth(1).getByRole("cell").first().click({ button: "right" });

  await expect(page.getByRole("menuitem")).toHaveText(["Restart", "Delete Server"]);
  await page.getByRole("menuitem", { name: "Restart" }).click();
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(await storyArgCalls(page, "onRowClick")).toEqual([]);
});

test("a click anywhere else on a row opens it, and the open row is marked", async ({ page }) => {
  await openStory(page, "data-display-datatable--with-open-row");
  const rows = page.getByRole("row");
  await expect(page.locator("tr[aria-current=true]")).toHaveCount(1);

  await rows
    .nth(2)
    .getByRole("cell")
    .last()
    .click({ position: { x: 1, y: 1 } });

  expect(await storyArgCalls(page, "onRowClick")).toHaveLength(1);
});

test("the focus is on the button of the row when a chosen action runs, also with the mouse", async ({
  page,
}) => {
  await openStory(page, "data-display-datatable--with-row-actions");
  const button = page
    .getByRole("row")
    .nth(1)
    .getByRole("button", { name: /^Actions for /u });

  await button.click();
  await page.getByRole("menuitem", { name: "Restart" }).click();
  await expect(button).toBeFocused();

  await button.blur();
  await page.getByRole("row").nth(1).getByRole("cell").first().click({ button: "right" });
  await page.getByRole("menuitem", { name: "Restart" }).click();
  await expect(button).toBeFocused();
});
