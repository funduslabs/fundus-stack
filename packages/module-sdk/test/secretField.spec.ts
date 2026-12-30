import type { Page } from "playwright/test";
import { expect, openStory, storyArgCalls, test } from "@fundusstack/module-sdk/playwright";

/** The id of a story of `SecretField.stories.tsx`. */
const story = (name: string) => `secrets-secretfield--${name}`;

/** The options of the picker on screen. */
const options = (page: Page) => page.getByRole("option");

/** The chips on screen. */
const chips = (page: Page) => page.locator("[data-slot=secret-reference]");

/** Opens a story and then its picker. */
async function openPicker(page: Page, name: string): Promise<void> {
  await openStory(page, story(name));
  await page.getByRole("button", { name: /^GitHub token/u }).click();
  await expect(page.getByRole("combobox")).toBeFocused();
}

/** Opens the form for a new secret in `/mcp`. */
async function openForm(page: Page): Promise<void> {
  await openPicker(page, "empty");
  await page.getByRole("option", { name: "Create New Secret Here" }).click();
  await expect(page.getByLabel("Name")).toHaveValue("NEW_TOKEN");
}

test.describe("SecretField shows a secret", () => {
  test("with its source and every status, and never as text", async ({ page }) => {
    await openStory(page, story("display"));
    await expect(chips(page)).toHaveText([
      "/mcp/GITHUB_TOKENInternal",
      "/payments/db/DATABASE_PASSWORDOps vault",
      "/payments/db/eu/REPLICA_TOKENOps vault",
      "/mcp/DELETED_TOKENInternalMissing",
      "/archive/OLD_TOKENOld vaultSource unavailable",
      "/locked/KEYLocked vaultSource unavailable",
      "/people/PAYROLL_KEYNo access",
      "/not a referenceInternalMissing",
    ]);
    await expect(page.getByRole("button")).toHaveCount(0);
  });

  test("with a link only when the user may list it", async ({ page }) => {
    await openStory(page, story("display"));
    await expect(page.getByRole("link")).toHaveCount(3);
    await expect(page.getByRole("link", { name: /GITHUB_TOKEN/u })).toHaveAttribute(
      "href",
      "/organization/secrets?reference=secret%3A%2F%2Fmcp%2FGITHUB_TOKEN",
    );
  });

  test("and opens its page through the router of the host", async ({ page }) => {
    await openStory(page, story("link-in-host"));
    await page.getByRole("link", { name: /GITHUB_TOKEN/u }).click();
    await expect(page.getByRole("heading", { name: "Secret secret://mcp/GITHUB_TOKEN" })).toBeVisible();
  });

  test("without a status while the platform does not answer", async ({ page }) => {
    await openPicker(page, "platform-unavailable");
    await expect(chips(page)).toHaveText("/mcp/GITHUB_TOKEN");
    await expect(page.getByRole("status")).toHaveText("The request failed (503).");
  });
});

test.describe("SecretField finds a secret", () => {
  test("opens the folder of the chosen secret and marks it", async ({ page }) => {
    await openPicker(page, "default");
    await expect(page.getByText("/mcp", { exact: true })).toBeVisible();
    await expect(options(page)).toHaveText([
      "GITHUB_TOKEN",
      "SLACK_BOT_TOKEN",
      /^Parent Folder/u,
      "Create New Secret Here",
    ]);
    // The first secret is the one Enter chooses, not "Parent Folder", which would be there before it.
    await expect(options(page).first()).toHaveAttribute("aria-selected", "true");
  });

  test("browses the folders that lead to secrets the user may use", async ({ page }) => {
    await openPicker(page, "empty-at-root");
    // `/payments` itself gives no right, only the folder in it.
    await expect(options(page)).toHaveText(["archiveOld vault", "lockedLocked vault", "mcp", "payments"]);
    await page.getByRole("option", { name: "payments" }).click();
    // `/payments/legacy` may only be listed.
    await expect(options(page)).toHaveText(["dbOps vault", /^Parent Folder/u]);
    await page.getByRole("option", { name: /^db/u }).click();
    // A source is read-only, so there is no "Create New Secret Here" in spite of the right to write.
    await expect(options(page)).toHaveText([
      "euOps vault",
      "team keysOps vaultNot bindable",
      "DATABASE_PASSWORDOps vault",
      "db-replicaOps vaultNot bindable",
      /^Parent Folder/u,
    ]);
    await page.getByRole("option", { name: /DATABASE_PASSWORD/u }).click();
    expect(await storyArgCalls(page, "onChange")).toEqual([["secret://payments/db/DATABASE_PASSWORD"]]);
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(chips(page)).toHaveText("/payments/db/DATABASE_PASSWORDOps vault");
  });

  test("opens the level of a secret inside a source, without a new secret there", async ({ page }) => {
    await openPicker(page, "in-source");
    await expect(options(page)).toHaveText(["REPLICA_TOKENOps vault", /^Parent Folder/u]);
  });

  test("searches every folder, but only for secrets the user may use", async ({ page }) => {
    await openPicker(page, "empty-at-root");
    await page.keyboard.type("token");
    await expect(options(page)).toHaveText(["/mcp/GITHUB_TOKEN", "/mcp/SLACK_BOT_TOKEN"]);
    await page.getByRole("combobox").fill("nothing like this");
    await expect(page.getByRole("status")).toHaveText("No secrets found");
    await page.getByRole("combobox").fill("slack");
    await expect(options(page)).toHaveText(["/mcp/SLACK_BOT_TOKEN"]);
    await page.keyboard.press("Enter");
    expect(await storyArgCalls(page, "onChange")).toEqual([["secret://mcp/SLACK_BOT_TOKEN"]]);
  });

  test("finds the secrets of the open folder by a single character", async ({ page }) => {
    await openPicker(page, "default");
    await page.keyboard.type("h");
    await expect(options(page)).toHaveText(["/mcp/GITHUB_TOKEN", "Create New Secret Here"]);
  });

  test("goes into a source level by level and back", async ({ page }) => {
    await openStory(page, story("source-folder"));
    await page.getByRole("option", { name: /^eu/u }).click();
    await expect(page.getByText("/payments/db/eu", { exact: true })).toBeVisible();
    await expect(options(page)).toHaveText(["REPLICA_TOKENOps vault", /^Parent Folder/u]);
    await page.keyboard.press("Backspace");
    await expect(page.getByText("/payments/db", { exact: true })).toBeVisible();
    await page.getByRole("option", { name: /^eu/u }).click();
    await page.getByRole("option", { name: /REPLICA_TOKEN/u }).click();
    expect(await storyArgCalls(page, "onChange")).toEqual([["secret://payments/db/eu/REPLICA_TOKEN"]]);
    await expect(chips(page)).toHaveText("/payments/db/eu/REPLICA_TOKENOps vault");
  });

  test("shows what no reference can name, but does not let the user choose or open it", async ({ page }) => {
    await openStory(page, story("source-folder"));
    for (const name of [/^db-replica/u, /^team keys/u]) {
      const option = page.getByRole("option", { name });
      await expect(option).toHaveAttribute("aria-disabled", "true");
      await option.click({ force: true });
    }
    await expect(page.getByText("/payments/db", { exact: true })).toBeVisible();
    expect(await storyArgCalls(page, "onChange")).toEqual([]);
  });

  test("searches the open level of a source besides the internal store", async ({ page }) => {
    await openStory(page, story("source-folder"));
    await page.getByRole("combobox").fill("password");
    await expect(options(page)).toHaveText(["/payments/db/DATABASE_PASSWORDOps vault"]);
    await page.getByRole("combobox").fill("token");
    await expect(options(page)).toHaveText(["/mcp/GITHUB_TOKEN", "/mcp/SLACK_BOT_TOKEN"]);
  });

  test("says why a source gives nothing", async ({ page }) => {
    await openStory(page, story("source-unavailable"));
    await expect(page.getByRole("status")).toHaveText("The source of this folder is not available.");
    await openStory(page, story("source-refused"));
    await expect(page.getByRole("status")).toHaveText("The source of this folder refuses the connection.");
    await openStory(page, story("source-path-missing"));
    await expect(page.getByRole("status")).toHaveText("No secrets in this folder");
  });

  test("offers the secrets chosen last, also after a reload", async ({ page }) => {
    await openPicker(page, "empty");
    await expect(page.getByRole("group", { name: "Recently used" })).toHaveCount(0);
    await page.getByRole("option", { name: "SLACK_BOT_TOKEN" }).click();
    await openPicker(page, "empty-at-root");
    await page.getByRole("option", { name: "payments" }).click();
    await page.getByRole("option", { name: /^db/u }).click();
    await page.getByRole("option", { name: /DATABASE_PASSWORD/u }).click();
    await openPicker(page, "empty-at-root");
    const recent = page.getByRole("group", { name: "Recently used" });
    await expect(recent.getByRole("option")).toHaveText([
      "/payments/db/DATABASE_PASSWORDOps vault",
      "/mcp/SLACK_BOT_TOKEN",
    ]);
  });
});

test.describe("SecretField creates a secret", () => {
  test("in the open folder and selects it at once, without submitting the form around it", async ({
    page,
  }) => {
    await openForm(page);
    await page.getByLabel(/^Value/u).fill("fake-value");
    await page.getByRole("button", { name: "Create Secret" }).click();
    await expect(chips(page)).toHaveText("/mcp/NEW_TOKENInternal");
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await storyArgCalls(page, "onChange")).toEqual([["secret://mcp/NEW_TOKEN"]]);
    expect(await storyArgCalls(page, "onSubmit")).toEqual([]);
  });

  test("shows why the platform refuses it", async ({ page }) => {
    await openForm(page);
    await page.getByLabel("Name").fill("GITHUB_TOKEN");
    await page.getByLabel(/^Value/u).fill("fake-value");
    await page.getByRole("button", { name: "Create Secret" }).click();
    await expect(page.getByRole("alert")).toHaveText("The folder already has a secret GITHUB_TOKEN.");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("combobox")).toBeFocused();
    expect(await storyArgCalls(page, "onChange")).toEqual([]);
  });
});

test.describe("SecretField", () => {
  test("removes the secret unless it is required", async ({ page }) => {
    await openStory(page, story("required"));
    await expect(chips(page)).toBeVisible();
    await expect(page.getByRole("button", { name: "Remove Secret" })).toHaveCount(0);
    await openStory(page, story("default"));
    await page.getByRole("button", { name: "Remove Secret" }).click();
    expect(await storyArgCalls(page, "onChange")).toEqual([[null]]);
    await expect(page.getByRole("button", { name: /Choose Secret$/u })).toBeVisible();
  });

  test("cannot be changed while disabled", async ({ page }) => {
    await openStory(page, story("disabled"));
    await expect(page.getByRole("button", { name: /Change$/u })).toBeDisabled();
  });

  test("speaks German", async ({ page }) => {
    await openStory(page, story("in-german"));
    await page.getByRole("button", { name: /Ändern$/u }).click();
    await expect(page.getByRole("option", { name: "Neues Secret hier anlegen" })).toBeVisible();
  });
});

test("SecretField creates no secret in a demo, but explains it and links to the contact", async ({
  page,
}) => {
  await openPicker(page, "in-demo");
  await page.getByRole("option", { name: "Create New Secret Here" }).click();
  await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveAttribute(
    "href",
    "https://example.com/contact",
  );
  await expect(page.getByLabel("Name")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "Talk to Us" })).toHaveCount(0);
});
