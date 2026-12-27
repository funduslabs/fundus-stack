import type { Page } from "playwright/test";
import { expect, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

/** A made-up key of several lines, as a PEM file ends: with a line break. */
const KEY = "-----BEGIN FAKE KEY-----\nbm90IGEga2V5\n  bm90IGEga2V5\n-----END FAKE KEY-----\n";

/** Pastes `text` into the element that has the focus. */
async function paste(page: Page, text: string): Promise<void> {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.evaluate((content) => navigator.clipboard.writeText(content), text);
  await page.keyboard.press("ControlOrMeta+V");
}

/** The texts of the options on screen, as screen readers read them. */
const options = (page: Page) => page.getByRole("option");

test.describe("SecretReference", () => {
  test("shows path, name and source, and the status unless the secret resolves", async ({ page }) => {
    await openStory(page, "secrets-secretreference--statuses");
    const chips = page.locator("[data-slot=secret-reference]");
    await expect(chips).toHaveText([
      "/payments/db/DATABASE_PASSWORDInternal",
      "/payments/db/DATABASE_PASSWORDOps vault",
      "/payments/db/DATABASE_PASSWORDInternalMissing",
      "/payments/db/DATABASE_PASSWORDOps vaultSource unavailable",
      "/payments/db/DATABASE_PASSWORDNo access",
    ]);
  });

  test("speaks German", async ({ page }) => {
    await openStory(page, "secrets-secretreference--in-german");
    await expect(page.getByText("Quelle nicht erreichbar")).toBeVisible();
    await expect(page.getByText("Kein Zugriff")).toBeVisible();
  });
});

test("SecretReference shows only the path while the status is unknown", async ({ page }) => {
  await openStory(page, "secrets-secretreference--unknown");
  await expect(page.locator("[data-slot=secret-reference]")).toHaveText("/payments/db/DATABASE_PASSWORD");
});

test.describe("SecretControl", () => {
  test("opens the popover, moves the focus with its view and gives it back", async ({ page }) => {
    await openStory(page, "secrets-secretcontrol--default");
    const trigger = page.getByRole("button", { name: "Change" });
    await trigger.click();
    await expect(page.getByRole("dialog", { name: "Choose Secret" })).toBeVisible();
    await expect(page.getByRole("combobox")).toBeFocused();
    await page.getByRole("option", { name: "Create New Secret Here" }).click();
    await expect(page.getByLabel("Name")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("reports the removal and keeps the focus", async ({ page }) => {
    await openStory(page, "secrets-secretcontrol--default");
    await page.getByRole("button", { name: "Remove Secret" }).click();
    expect(await storyArgCalls(page, "onRemove")).toEqual([[]]);
    await expect(page.getByRole("button", { name: "Change" })).toBeFocused();
  });

  test("takes label, help text and required from the field", async ({ page }) => {
    await openStory(page, "secrets-secretcontrol--in-field");
    const trigger = page.getByRole("button", { name: /^Password of the database.* Change$/u });
    await expect(trigger).toHaveAccessibleDescription("The gateway signs in with it.");
    await expect(page.getByRole("button", { name: "Remove Secret" })).toHaveCount(0);
  });

  test("cannot be changed while disabled", async ({ page }) => {
    await openStory(page, "secrets-secretcontrol--disabled");
    await expect(page.getByRole("button", { name: "Change" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Remove Secret" })).toBeDisabled();
  });
});

test.describe("SecretPicker", () => {
  test("lists the recently used secrets above the open folder", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--default");
    await expect(page.getByRole("group", { name: "Recently used" })).toBeVisible();
    await expect(options(page)).toHaveText([
      "/payments/STRIPE_API_KEY",
      "/mcp/GITHUB_TOKEN",
      "mcp",
      "payments",
      "SLACK_BOT_TOKEN",
    ]);
  });

  test("opens a folder on Enter and goes up on Backspace in the empty search", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--default");
    const input = page.getByRole("combobox");
    await input.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.getByText("/payments", { exact: true })).toBeVisible();
    await expect(page.getByRole("option", { name: "STRIPE_API_KEY", exact: true })).toBeVisible();
    expect(await storyArgCalls(page, "onPathChange")).toEqual([["/payments"]]);
    await page.keyboard.press("Backspace");
    await expect(page.getByText("SLACK_BOT_TOKEN", { exact: true })).toBeVisible();
    expect(await storyArgCalls(page, "onPathChange")).toEqual([["/payments"], ["/"]]);
  });

  test("keeps the focus in the search after a click on a folder", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--default");
    await page.getByRole("combobox").focus();
    await page.getByRole("option", { name: "mcp", exact: true }).click();
    await expect(page.getByRole("option", { name: "GITHUB_TOKEN", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox")).toBeFocused();
    await page.keyboard.press("Backspace");
    expect(await storyArgCalls(page, "onPathChange")).toEqual([["/mcp"], ["/"]]);
  });

  test("goes up with the parent folder item too", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--in-folder");
    await page.getByRole("option", { name: /Parent Folder/u }).click();
    expect(await storyArgCalls(page, "onPathChange")).toEqual([["/payments"]]);
  });

  test("reports the chosen secret, but not one that cannot be bound", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--in-folder");
    await expect(page.getByRole("option", { name: /db-replica/u })).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByRole("option", { name: /team keys/u })).toHaveAttribute("aria-disabled", "true");
    await page.getByRole("option", { name: /DATABASE_URL/u }).click();
    expect(await storyArgCalls(page, "onSelect")).toEqual([
      [{ kind: "secret", path: "/payments/db", name: "DATABASE_URL", sourceLabel: "Ops vault" }],
    ]);
  });

  test("shows search results as path and name", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--searching");
    await expect(page.getByRole("group", { name: "Results" })).toBeVisible();
    await expect(options(page)).toHaveText(["/SLACK_BOT_TOKEN", "/mcp/GITHUB_TOKEN"]);
  });

  test("offers to create a secret in the open folder", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--with-create");
    await page.getByRole("option", { name: "Create New Secret Here" }).click();
    expect(await storyArgCalls(page, "onCreate")).toEqual([["/payments"]]);
  });

  test("says why it shows nothing", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--loading");
    await expect(page.getByRole("status")).toHaveText("Loading…");
    await openStory(page, "secrets-secretpicker--empty-folder");
    await expect(page.getByRole("status")).toHaveText("No secrets in this folder");
    await openStory(page, "secrets-secretpicker--no-results");
    await expect(page.getByRole("status")).toHaveText("No secrets found");
    await openStory(page, "secrets-secretpicker--source-unavailable");
    await expect(page.getByRole("status")).toHaveText("The source of this folder is not available.");
    await openStory(page, "secrets-secretpicker--source-refused");
    await expect(page.getByRole("status")).toHaveText("The source of this folder refuses the connection.");
    await openStory(page, "secrets-secretpicker--with-error");
    await expect(page.getByRole("status")).toHaveText("The platform could not be reached.");
  });

  test("speaks German", async ({ page }) => {
    await openStory(page, "secrets-secretpicker--in-german");
    await expect(page.getByPlaceholder("Secrets suchen…")).toBeVisible();
    await expect(page.getByRole("option", { name: "Neues Secret hier anlegen" })).toBeVisible();
  });
});

test.describe("SecretCreateForm", () => {
  test("starts with the suggested name and masks the value until shown", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--default");
    await expect(page.getByLabel("Name")).toHaveValue("DATABASE_PASSWORD");
    const value = page.getByLabel(/^Value/u);
    await expect(value).toHaveCSS("-webkit-text-security", "disc");
    await page.getByRole("button", { name: "Show Value" }).click();
    await expect(value).toHaveCSS("-webkit-text-security", "none");
    await page.getByRole("button", { name: "Hide Value" }).click();
    await expect(value).toHaveCSS("-webkit-text-security", "disc");
  });

  test("checks name and value before it submits them", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--empty");
    await page.getByRole("button", { name: "Create Secret" }).click();
    await expect(page.getByText("Enter a name.")).toBeVisible();
    await expect(page.getByText("Enter a value.")).toBeVisible();
    await page.getByLabel("Name").fill("1st-key");
    await expect(page.getByText(/Use only capital letters/u)).toBeVisible();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([]);
    await page.getByLabel("Name").fill("API_KEY");
    await page.getByLabel(/^Value/u).fill("fake-value");
    await page.getByRole("button", { name: "Create Secret" }).click();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([[{ name: "API_KEY", value: "fake-value" }]]);
  });

  test("keeps every line of a pasted key, masked", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--default");
    const value = page.getByLabel(/^Value/u);
    await value.focus();
    await paste(page, KEY);
    await expect(value).toHaveValue(KEY);
    await expect(value).toHaveAttribute("rows", "5");
    await expect(value).toHaveCSS("-webkit-text-security", "disc");
    await page.getByRole("button", { name: "Create Secret" }).click();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([[{ name: "DATABASE_PASSWORD", value: KEY }]]);
  });

  test("submits on Enter while the value is masked, and adds a line while it is shown", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--default");
    const value = page.getByLabel(/^Value/u);
    await page.getByRole("button", { name: "Show Value" }).click();
    await value.fill("one");
    await value.press("Enter");
    await expect(value).toHaveValue("one\n");
    await page.getByRole("button", { name: "Hide Value" }).click();
    await value.press("Enter");
    expect(await storyArgCalls(page, "onSubmit")).toEqual([[{ name: "DATABASE_PASSWORD", value: "one\n" }]]);
  });

  test("rejects a value longer than 64 KiB", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--default");
    await page.getByLabel(/^Value/u).fill("x".repeat(65_537));
    await page.getByRole("button", { name: "Create Secret" }).click();
    await expect(page.getByText("The value is longer than 64 KiB.")).toBeVisible();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([]);
  });

  test("speaks German", async ({ page }) => {
    await openStory(page, "secrets-secretcreateform--in-german");
    await expect(page.getByRole("button", { name: "Secret anlegen" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Wert anzeigen" })).toBeVisible();
  });
});

test.describe("SecretReplaceForm", () => {
  test("checks the new value on submit and reports it", async ({ page }) => {
    await openStory(page, "secrets-secretreplaceform--default");
    await page.getByRole("button", { name: "Replace Value" }).click();
    await expect(page.getByText("Enter a value.")).toBeVisible();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([]);
    const value = page.getByLabel("New value");
    await expect(value).toHaveCSS("-webkit-text-security", "disc");
    await value.fill("not-a-real-value");
    await page.getByRole("button", { name: "Replace Value" }).click();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([["not-a-real-value"]]);
  });

  test("keeps every line of a pasted key", async ({ page }) => {
    await openStory(page, "secrets-secretreplaceform--default");
    await page.getByLabel("New value").focus();
    await paste(page, KEY);
    await page.getByRole("button", { name: "Replace Value" }).click();
    expect(await storyArgCalls(page, "onSubmit")).toEqual([[KEY]]);
  });

  test("announces why the value could not be replaced", async ({ page }) => {
    await openStory(page, "secrets-secretreplaceform--with-error");
    await expect(page.getByRole("alert")).toHaveText("Someone replaced the value in the meantime.");
  });
});
