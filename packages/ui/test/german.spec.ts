import { expect, expectAccessible, openStory, test } from "@fundusstack/storybook/playwright";

// The stories set the page's language to German (`globals: { language: "de" }`) and pass no text of the kit.
// `expectAccessible` checks whole pages (a main landmark, a level-1 heading), so only the screen runs it here;
// axe checks every story of a component in `src/stories.test.tsx`.

test("the LoginScreen speaks German", async ({ page }) => {
  await openStory(page, "screens-loginscreen--german");
  await expect(page.getByRole("heading", { level: 1, name: "Bei Fundus anmelden" })).toBeVisible();
  await expect(page.getByLabel("E-Mail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter mit E-Mail" })).toBeVisible();
  await expectAccessible(page);
});

test("the DataTable speaks German", async ({ page }) => {
  await openStory(page, "data-display-datatable--in-german");
  await expect(page.getByRole("checkbox", { name: "Alle Zeilen auswählen" })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "warehouse auswählen" })).toBeChecked();
  await page.getByRole("button", { name: "Nach Tools sortieren" }).click();
  await expect(page.locator('th[aria-sort="ascending"]')).toContainText("Tools");
});

test("the Dialog speaks German", async ({ page }) => {
  await openStory(page, "overlays-dialog--open-in-german");
  const dialog = page.getByRole("dialog", { name: "Connect an MCP server" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Schließen" }).click();
  await expect(dialog).toBeHidden();
});
