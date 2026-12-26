import {
  expect,
  expectAccessible,
  openStory,
  test,
  updateStoryArgs,
} from "@fundusstack/module-sdk/playwright";

// The stories set the page's language to German (`globals: { language: "de" }`) and pass no text of the kit.
// axe checks every story in `stories.spec.ts`, these in German as well.

test("the LoginScreen speaks German", async ({ page }) => {
  await openStory(page, "screens-loginscreen--german");
  await expect(page.getByRole("heading", { level: 1, name: "Bei Fundus anmelden" })).toBeVisible();
  await expect(page.getByLabel("E-Mail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Weiter mit E-Mail" })).toBeVisible();
  await expectAccessible(page);
});

test("the steps of the LoginScreen speak German", async ({ page }) => {
  await openStory(page, "screens-loginscreen--german-email-code");
  await expect(page.getByRole("heading", { name: "Prüfen Sie Ihre E-Mails" })).toBeVisible();
  await expect(page.getByLabel("Code aus der E-Mail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Andere Adresse verwenden" })).toBeVisible();
});

test("the UiTranslationProvider sets the language below it, plurals included", async ({ page }) => {
  await openStory(page, "foundations-uitranslationprovider--german");
  await expect(page.getByText("Noch 1 Versuch", { exact: true })).toBeVisible();
  await updateStoryArgs(page, { language: "en" });
  await expect(page.getByText("1 attempt left", { exact: true })).toBeVisible();
});

test("the UiTranslationProvider takes a regional tag as its language", async ({ page }) => {
  await openStory(page, "foundations-uitranslationprovider--austrian-german");
  await expect(page.getByText("Noch 1 Versuch", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Andere Adresse verwenden" })).toBeVisible();
});

test("the UiTranslationProvider falls back to English for a language the kit does not have", async ({
  page,
}) => {
  await openStory(page, "foundations-uitranslationprovider--french");
  await expect(page.getByText("1 attempt left", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Use another address" })).toBeVisible();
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
