import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { chooseRowAction } from "./support/chooseRowAction.ts";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";

test("a member sets up an authenticator app voluntarily and saves its recovery codes", async ({ page }) => {
  await openStory(page, "routes-account--profile-as-member");
  await expect(page.getByRole("heading", { level: 2, name: "Profile", exact: true })).toBeVisible();
  await expect(page.getByText("No authenticator app yet.", { exact: false })).toBeVisible();
  await expectSettledAccessible(page);

  await page.getByRole("button", { name: "Add Authenticator App" }).click();
  const dialog = page.getByRole("dialog", { name: "Add an Authenticator App" });
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByText("Enter a name.")).toBeVisible();
  await dialog.getByRole("textbox", { name: "Name" }).fill("Personal phone");
  await dialog.getByRole("button", { name: "Continue" }).click();

  await expect(dialog.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await expect(dialog.getByText("JBSW Y3DP EHPK 3PXP")).toBeVisible();
  await expectSettledAccessible(page);
  const code = dialog.getByRole("textbox", { name: "Code from the app" });
  await code.fill("000000");
  await dialog.getByRole("button", { name: "Confirm" }).click();
  await expect(dialog.getByText("That code is not right.", { exact: false })).toBeVisible();
  await code.fill("123456");
  await dialog.getByRole("button", { name: "Confirm" }).click();

  const codes = page.getByRole("dialog", { name: "Save Your Recovery Codes" });
  await expect(codes.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
  await expect(codes.getByRole("button", { name: "Done" })).toBeDisabled();
  await codes.getByRole("checkbox", { name: "I have saved these codes" }).check();
  await codes.getByRole("button", { name: "Done" }).click();
  await expect(codes).toBeHidden();

  const apps = page.getByRole("table", { name: "Authenticator apps" });
  await expect(apps.getByRole("row", { name: /Personal phone.*Active/u })).toBeVisible();
  // The codes are gone with the dialog.
  await expect(page.getByText("story-00-code")).toHaveCount(0);
});

test("leaving the setup before the first code removes the app that is not confirmed", async ({ page }) => {
  await openStory(page, "routes-account--profile-as-member");
  await page.getByRole("button", { name: "Add Authenticator App" }).click();
  const dialog = page.getByRole("dialog", { name: "Add an Authenticator App" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Tablet");
  await dialog.getByRole("button", { name: "Continue" }).click();
  await expect(dialog.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("No authenticator app yet.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Authenticator App" })).toBeEnabled();
});

test("new recovery codes ask for a new proof of identity and are shown once", async ({ page }) => {
  await openStory(page, "routes-account--profile");
  await expect(page.getByRole("heading", { level: 2, name: "Profile", exact: true })).toBeVisible();
  await chooseRowAction(page, "Work phone", "New Recovery Codes");
  await page
    .getByRole("alertdialog", { name: "Create new recovery codes for “Work phone”?" })
    .getByRole("button", { name: "Create Codes" })
    .click();

  const stepUp = page.getByRole("dialog", { name: "Confirm it is you" });
  await expect(stepUp).toBeVisible();
  await expectSettledAccessible(page);
  await stepUp.getByRole("textbox", { name: "Code from the app" }).fill("000000");
  await stepUp.getByRole("button", { name: "Confirm" }).click();
  await expect(stepUp.getByText("That code is not right.", { exact: false })).toBeVisible();
  await stepUp.getByRole("button", { name: "Use a Recovery Code Instead" }).click();
  await stepUp.getByRole("textbox", { name: "Recovery code" }).fill("story-03-code");
  await stepUp.getByRole("button", { name: "Confirm" }).click();
  await expect(stepUp).toBeHidden();

  const codes = page.getByRole("dialog", { name: "Save Your Recovery Codes" });
  await expect(codes.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
  await codes.getByRole("checkbox", { name: "I have saved these codes" }).check();
  await codes.getByRole("button", { name: "Done" }).click();
  await expect(codes).toBeHidden();
});

test("a new language and theme apply at once, to the console and the modules, without a reload", async ({
  page,
}) => {
  await openStory(page, "routes-account--profile");
  await expect(page.getByRole("heading", { level: 2, name: "Profile", exact: true })).toBeVisible();
  const frame = page.locator("html");
  // A reload would lose this.
  await page.evaluate(() => Object.assign(window, { profileTestMarker: true }));

  await page.getByRole("radio", { name: "Deutsch" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Profil", exact: true })).toBeVisible();
  await expect(frame).toHaveAttribute("lang", "de");
  await expect(page.getByRole("radio", { name: "Deutsch" })).toBeChecked();

  await page.getByRole("radio", { name: "Dunkel" }).click();
  await expect(frame).toHaveAttribute("data-theme", "dark");
  await expectSettledAccessible(page);

  // The sample module `notes` speaks the new language on the overview.
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { level: 1, name: "Willkommen, Ada" })).toBeVisible();
  await expect(page.getByText("Neueste Notizen")).toBeVisible();
  expect(await page.evaluate(() => "profileTestMarker" in window)).toBe(true);
});

test("a language and theme chosen in one browser apply after signing in on another", async ({
  page,
  browser,
  baseURL,
}) => {
  await openStory(page, "routes-account--profile");
  await expect(page.getByRole("heading", { level: 2, name: "Profile", exact: true })).toBeVisible();
  const saves: { ifMatch: string | null; body: unknown }[] = [];
  page.on("request", (request) => {
    if (request.method() === "PATCH" && new URL(request.url()).pathname === "/api/platform/v1/auth/me") {
      saves.push({ ifMatch: request.headers()["if-match"] ?? null, body: request.postDataJSON() });
    }
  });

  await page.getByRole("radio", { name: "Deutsch" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Profil", exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "Dunkel" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  // Each choice is saved on the account, with the account's current ETag.
  await expect
    .poll(() => saves.map((save) => save.body))
    .toEqual([
      { data: { type: "users", id: "01900000-0000-7616-8461-000000000000", attributes: { locale: "de" } } },
      { data: { type: "users", id: "01900000-0000-7616-8461-000000000000", attributes: { theme: "dark" } } },
    ]);
  expect(saves.map((save) => save.ifMatch)).toEqual(['"1"', '"2"']);

  // Another browser keeps nothing; its console starts with what the account holds.
  const other = await browser.newContext(baseURL === undefined ? {} : { baseURL });
  const otherPage = await other.newPage();
  await openStory(otherPage, "routes-account--profile-from-account");
  await expect(otherPage.getByRole("heading", { level: 2, name: "Profil", exact: true })).toBeVisible();
  await expect(otherPage.locator("html")).toHaveAttribute("lang", "de");
  await expect(otherPage.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(otherPage.getByRole("radio", { name: "Dunkel" })).toBeChecked();
  expect(await otherPage.evaluate(() => Object.keys(localStorage))).toEqual([]);
  await other.close();
});

test("a second app needs a new proof of identity, asked for in the same dialog", async ({ page }) => {
  await openStory(page, "routes-account--add-authenticator-app");
  const stepUp = page.getByRole("dialog", { name: "Confirm it is you" });
  await expect(stepUp).toBeVisible();
  // One dialog above the account, whichever step it shows.
  await expect(page.getByRole("dialog", { includeHidden: true })).toHaveCount(2);
  const code = stepUp.getByRole("textbox", { name: "Code from the app" });
  await expect(code).toBeFocused();
  await expectSettledAccessible(page);
  await code.fill("123456");
  await stepUp.getByRole("button", { name: "Confirm" }).click();

  const scan = page.getByRole("dialog", { name: "Add an Authenticator App" });
  await expect(scan.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
  await expect(page.getByRole("dialog", { includeHidden: true })).toHaveCount(2);
});

test("cancelling the proof of identity adds no app", async ({ page }) => {
  const posts: string[] = [];
  await openStory(page, "routes-account--add-authenticator-app");
  const stepUp = page.getByRole("dialog", { name: "Confirm it is you" });
  await expect(stepUp).toBeVisible();
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(request.url());
  });
  await stepUp.getByRole("button", { name: "Cancel" }).click();
  await expect(stepUp).toBeHidden();
  await expect(page.getByRole("table", { name: "Authenticator apps" }).getByText("Tablet")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add Authenticator App" })).toBeEnabled();
  expect(posts).toEqual([]);
});
