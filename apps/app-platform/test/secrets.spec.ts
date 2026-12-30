import type { Page, Request } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

const API = "/api/platform/v1";
const VALUE = "story-value-of-stripe_api_key";

/** A made-up key of several lines, as a PEM file ends: with a line break. */
const KEY = "-----BEGIN FAKE KEY-----\nbm90IGEga2V5\n-----END FAKE KEY-----\n";

/** Pastes `text` into the element that has the focus. */
async function paste(page: Page, text: string): Promise<void> {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.evaluate((content) => navigator.clipboard.writeText(content), text);
  await page.keyboard.press("ControlOrMeta+V");
}

/** Every request to the platform API the page sends from now on. */
function platformRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith(API)) requests.push(request);
  });
  return requests;
}

/** The address the console shows, in the memory history of a story. */
function addressOf(page: Page): Promise<string> {
  return page.evaluate(() => {
    const host = Reflect.get(window, "storyHost") as { router: { state: { location: { href: string } } } };
    return host.router.state.location.href;
  });
}

/** What the caches of queries and mutations and the browser storage hold, as text. */
function keptByPage(page: Page): Promise<string> {
  return page.evaluate(() => {
    interface ICache {
      getAll(): { state: unknown; options?: { mutationKey?: unknown } }[];
    }
    const host = Reflect.get(window, "storyHost") as {
      queryClient: { getQueryCache(): ICache; getMutationCache(): ICache };
    };
    return JSON.stringify([
      host.queryClient
        .getQueryCache()
        .getAll()
        .map(({ state }) => state),
      host.queryClient
        .getMutationCache()
        .getAll()
        .map(({ state }) => state),
      Object.entries(localStorage),
      Object.entries(sessionStorage),
      location.href,
    ]);
  });
}

const contents = (page: Page, path: string) => page.getByRole("table", { name: `Contents of ${path}` });

/** Opens the question before the open folder is deleted. */
async function askToDeleteFolder(page: Page): Promise<void> {
  await page.getByRole("button", { name: "More Actions" }).click();
  await page.getByRole("menuitem", { name: "Delete Folder" }).click();
}

test.describe("the browser", () => {
  test("lists folders first, then secrets, each a link", async ({ page }) => {
    await openStory(page, "routes-secrets--secrets");
    const links = contents(page, "/").getByRole("link");
    await expect(links).toHaveText(["mcp", "payments", "staging", "SLACK_BOT_TOKEN"]);
    await links.filter({ hasText: "payments" }).click();
    await expect(contents(page, "/payments").getByRole("link")).toHaveText([
      "db",
      "STRIPE_API_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ]);
    expect(await addressOf(page)).toBe("/organization/secrets?path=%2Fpayments");
    await page.getByRole("navigation", { name: "Folder" }).getByRole("link", { name: "All Secrets" }).click();
    await expect(contents(page, "/")).toBeVisible();
  });

  test("reads a source live, says it is read-only and not searched", async ({ page }) => {
    await openStory(page, "routes-secrets--source-folder");
    await expect(page.getByText("The secret source “Ops vault” holds what is in this folder")).toBeVisible();
    await expect(page.getByText("The search covers only the internal store", { exact: false })).toBeVisible();
    const table = contents(page, "/payments/db");
    await expect(table.getByRole("link")).toHaveText(["replica", "DATABASE_PASSWORD"]);
    await expect(table.getByRole("row").filter({ hasText: "db-legacy" })).toContainText("Not bindable");
    await expect(page.getByRole("button", { name: "New Secret" })).toHaveCount(0);
    await table.getByRole("link", { name: "replica" }).click();
    await expect(contents(page, "/payments/db/replica").getByRole("link")).toHaveText(["REPLICA_PASSWORD"]);
    await expect(page.getByRole("tab", { name: "Access" })).toHaveCount(0);
  });

  test("says at once that a source is down, and tries again", async ({ page }) => {
    await openStory(page, "routes-secrets--source-unavailable");
    const requests = platformRequests(page);
    await expect(page.getByText("The secret source cannot be reached.", { exact: false })).toBeVisible();
    await page.getByRole("button", { name: "Try Again" }).click();
    await expect.poll(() => requests.filter((r) => r.url().includes("secret-entries")).length).toBe(1);
  });

  test("searches folders and secrets in every folder", async ({ page }) => {
    await openStory(page, "routes-secrets--secrets");
    await page.getByRole("searchbox", { name: "Search secrets" }).fill("payments");
    const results = page.getByRole("table", { name: "Search results" });
    await expect(results.getByRole("link")).toHaveText([
      "payments",
      "db",
      "STRIPE_API_KEY",
      "STRIPE_WEBHOOK_SECRET",
    ]);
    await page.getByRole("searchbox", { name: "Search secrets" }).fill("nothing-like-it");
    await expect(page.getByText("Nothing found")).toBeVisible();
    await page.getByRole("searchbox", { name: "Search secrets" }).fill("");
    await expect(contents(page, "/")).toBeVisible();
  });

  test("leads a member to the only folder they may list", async ({ page }) => {
    await openStory(page, "routes-secrets--secrets-as-member");
    await expect(contents(page, "/").getByRole("link")).toHaveText(["payments"]);
    await expect(page.getByRole("button", { name: "New Folder" })).toHaveCount(0);
    await page.getByRole("link", { name: "payments" }).click();
    await expect(contents(page, "/payments").getByRole("link", { name: "STRIPE_API_KEY" })).toBeVisible();
    await expect(page.getByRole("button", { name: "New Secret" })).toHaveCount(0);
    await expect(page.getByRole("tab")).toHaveCount(0);
  });
});

test.describe("creating", () => {
  test("a secret keeps its value out of every cache", async ({ page }) => {
    await openStory(page, "routes-secrets--folder");
    await page.getByRole("button", { name: "New Secret" }).click();
    const dialog = page.getByRole("dialog", { name: "New Secret" });
    await dialog.getByLabel("Name").fill("STRIPE_API_KEY");
    await dialog.getByRole("textbox", { name: "Value" }).fill("story-new-value");
    await dialog.getByRole("button", { name: "Create Secret" }).click();
    await expect(dialog.getByRole("alert")).toHaveText("The folder already has something with this name.");
    await dialog.getByLabel("Name").fill("STRIPE_RESTRICTED_KEY");
    await dialog.getByRole("button", { name: "Create Secret" }).click();
    await expect(toasts(page).getByText("“STRIPE_RESTRICTED_KEY” was created.")).toBeVisible();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "New Secret" })).toBeFocused();
    await expect(page.getByRole("link", { name: "STRIPE_RESTRICTED_KEY" })).toBeVisible();
    expect(await keptByPage(page)).not.toContain("story-new-value");
  });

  test("a secret with a key of several lines keeps every line", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--folder");
    await page.getByRole("button", { name: "New Secret" }).click();
    const dialog = page.getByRole("dialog", { name: "New Secret" });
    await dialog.getByLabel("Name").fill("TLS_KEY");
    await dialog.getByRole("textbox", { name: "Value" }).focus();
    await paste(page, KEY);
    await dialog.getByRole("button", { name: "Create Secret" }).click();
    await expect(dialog).toBeHidden();
    const post = requests.find((request) => request.method() === "POST");
    expect(post?.postDataJSON().data.attributes).toMatchObject({ name: "TLS_KEY", value: KEY });
  });

  test("a folder of the internal store opens it", async ({ page }) => {
    await openStory(page, "routes-secrets--folder");
    await page.getByRole("button", { name: "New Folder" }).click();
    const dialog = page.getByRole("dialog", { name: "New Folder" });
    await dialog.getByRole("button", { name: "Create Folder" }).click();
    await expect(dialog.getByText("Use only letters", { exact: false })).toBeVisible();
    await dialog.getByLabel("Name").fill("refunds");
    await dialog.getByRole("button", { name: "Create Folder" }).click();
    await expect(page.getByText("This folder is empty")).toBeVisible();
    expect(await addressOf(page)).toBe("/organization/secrets?path=%2Fpayments%2Frefunds");
  });

  test("a folder from a source navigates its paths live", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--secrets");
    await page.getByRole("button", { name: "New Folder" }).click();
    const dialog = page.getByRole("dialog", { name: "New Folder" });
    await dialog.getByLabel("Name").fill("vault");
    await dialog.getByRole("radio", { name: "From source" }).click();
    await dialog.getByRole("button", { name: "Create Folder" }).click();
    await expect(dialog.getByText("Choose a source.")).toBeVisible();
    await dialog.getByRole("combobox", { name: "Secret source" }).click();
    await page.getByRole("option", { name: "Legacy vault" }).click();
    await expect(dialog.getByText("The secret source cannot be reached.", { exact: false })).toBeVisible();
    await dialog.getByRole("combobox", { name: "Secret source" }).click();
    await page.getByRole("option", { name: "Ops vault" }).click();
    await dialog.getByRole("button", { name: "kv" }).click();
    await expect(dialog.getByText("ZONE")).toBeVisible();
    await expectSettledAccessible(page);
    await dialog.getByRole("button", { name: "payments" }).click();
    await dialog.getByRole("button", { name: "kv" }).click();
    await dialog.getByRole("button", { name: "Create Folder" }).click();
    await expect(dialog).toBeHidden();
    const post = requests.find((request) => request.method() === "POST");
    expect(post?.postDataJSON()).toMatchObject({
      data: {
        attributes: { name: "vault", sourcePath: "/kv" },
        relationships: { source: { data: { type: "secret-sources" } } },
      },
    });
    expect(await addressOf(page)).toBe("/organization/secrets?path=%2Fvault");
  });
});

test.describe("deleting", () => {
  test("a folder in use lists the consumers and offers no way on", async ({ page }) => {
    await openStory(page, "routes-secrets--source-folder");
    await askToDeleteFolder(page);
    const dialog = page.getByRole("alertdialog", { name: "Delete the folder “/payments/db”?" });
    await dialog.getByRole("button", { name: "Delete Folder" }).click();
    await expect(dialog.getByText("Services still use it")).toBeVisible();
    await expect(dialog.getByText("gateway/server:123", { exact: false })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Delete Folder" })).toHaveCount(0);
    await expectSettledAccessible(page);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("button", { name: "More Actions" })).toBeFocused();
  });

  test("an empty folder leads back to the one above", async ({ page }) => {
    await openStory(page, "routes-secrets--folder-empty");
    await askToDeleteFolder(page);
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete Folder" }).click();
    await expect(contents(page, "/").getByRole("link", { name: "payments" })).toBeVisible();
    await expect(page.getByRole("link", { name: "staging" })).toHaveCount(0);
  });

  test("a secret in use lists the consumers, one without any goes", async ({ page }) => {
    await openStory(page, "routes-secrets--secret");
    await page.getByRole("button", { name: "Delete" }).click();
    const dialog = page.getByRole("alertdialog", { name: "Delete “STRIPE_API_KEY”?" });
    await dialog.getByRole("button", { name: "Delete Secret" }).click();
    await expect(dialog.getByRole("listitem")).toHaveCount(2);
    await expect(dialog.getByRole("link", { name: "ci" })).toBeVisible();

    await openStory(page, "routes-secrets--secret-unused");
    await page.getByRole("button", { name: "Delete" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete Secret" }).click();
    await expect(contents(page, "/payments").getByRole("link")).toHaveText(["db", "STRIPE_API_KEY"]);
  });
});

test.describe("a secret", () => {
  test("shows its facts and who uses it", async ({ page }) => {
    await openStory(page, "routes-secrets--secret");
    await expect(page.getByText("secret://payments/STRIPE_API_KEY")).toBeVisible();
    await expect(page.getByRole("link", { name: "Ada" })).toBeVisible();
    const usedBy = page.getByRole("table", { name: "Used by" });
    await expect(usedBy.getByRole("row")).toHaveCount(3);
    await expect(usedBy.getByRole("link", { name: "ci" })).toBeVisible();
    await expect(usedBy.getByText("connector/connection:7")).toBeVisible();
  });

  test("reveals the value for 30 seconds and keeps it nowhere else", async ({ page }) => {
    await page.clock.install();
    await openStory(page, "routes-secrets--secret");
    await expect(page.getByText(VALUE)).toHaveCount(0);
    await page.getByRole("button", { name: "Reveal" }).click();
    await expect(page.getByText(VALUE)).toBeVisible();
    expect(await keptByPage(page)).not.toContain(VALUE);
    expect(await addressOf(page)).not.toContain("story-value");
    await page.clock.runFor(29_000);
    await expect(page.getByText(VALUE)).toBeVisible();
    await page.clock.runFor(2_000);
    await expect(page.getByText(VALUE)).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Reveal" })).toBeVisible();
  });

  test("drops the value when the page is left", async ({ page }) => {
    await openStory(page, "routes-secrets--secret");
    await page.getByRole("button", { name: "Reveal" }).click();
    await expect(page.getByText(VALUE)).toBeVisible();
    await page.getByRole("link", { name: "/payments" }).first().click();
    await contents(page, "/payments").getByRole("link", { name: "STRIPE_API_KEY" }).click();
    await expect(page.getByRole("button", { name: "Reveal" })).toBeVisible();
    await expect(page.getByText(VALUE)).toHaveCount(0);

    await page.getByRole("button", { name: "Reveal" }).click();
    await expect(page.getByText(VALUE)).toBeVisible();
    // The browser may keep the page for its Back button. The mocked API stops with this event, so it comes last.
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
    await expect(page.getByText(VALUE)).toHaveCount(0);
  });

  test("replaces the value with its ETag", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--secret");
    await page.getByRole("button", { name: "Replace Value" }).click();
    const dialog = page.getByRole("dialog", { name: "Replace the value of “STRIPE_API_KEY”" });
    await dialog.getByLabel("New value").fill("story-replaced-value");
    await dialog.getByRole("button", { name: "Replace Value" }).click();
    await expect(toasts(page).getByText("The value of “STRIPE_API_KEY” was replaced.")).toBeVisible();
    const patch = requests.find((request) => request.method() === "PATCH");
    expect(patch?.headers()["if-match"]).toBeTruthy();
    expect(await keptByPage(page)).not.toContain("story-replaced-value");
    await page.getByRole("button", { name: "Reveal" }).click();
    await expect(page.getByText("story-replaced-value")).toBeVisible();
  });

  test("reveals a key of several lines as it was pasted", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--secret");
    await page.getByRole("button", { name: "Replace Value" }).click();
    const dialog = page.getByRole("dialog", { name: "Replace the value of “STRIPE_API_KEY”" });
    await dialog.getByLabel("New value").focus();
    await paste(page, KEY);
    await dialog.getByRole("button", { name: "Replace Value" }).click();
    await expect(dialog).toBeHidden();
    const patch = requests.find((request) => request.method() === "PATCH");
    expect(patch?.postDataJSON().data.attributes.value).toBe(KEY);
    await page.getByRole("button", { name: "Reveal" }).click();
    expect(await page.locator("pre", { hasText: "BEGIN FAKE KEY" }).textContent()).toBe(KEY);
  });

  test("of a source can be revealed but not changed here", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--secret-of-source");
    await expect(page.getByText(/^Ops vault, retrieved /u)).toBeVisible();
    await expect(page.getByRole("button", { name: "Replace Value" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);
    await page.getByRole("button", { name: "Reveal" }).click();
    await expect(page.getByText("story-value-of-database_password")).toBeVisible();
    const reveal = requests.find((request) => request.url().endsWith("/reveal"));
    expect(reveal?.postDataJSON()).toEqual({
      data: { type: "secret-entries", attributes: { path: "/", name: "DATABASE_PASSWORD" } },
    });
  });

  test("offers a member without the rights neither the value nor a change", async ({ page }) => {
    await openStory(page, "routes-secrets--secret-as-member");
    await expect(page.getByText("You may not see the value.", { exact: false })).toBeVisible();
    await expect(page.getByRole("button", { name: "Reveal" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Replace Value" })).toHaveCount(0);
  });
});

test.describe("the Access tab", () => {
  test("lists rights given here and above", async ({ page }) => {
    await openStory(page, "routes-secrets--folder-access");
    const table = page.getByRole("table", { name: "Who has access" });
    await expect(table.getByRole("row")).toHaveCount(4);
    const inherited = table.getByRole("row").filter({ hasText: "with subteams" });
    await expect(inherited.getByRole("link", { name: "/", exact: true })).toBeVisible();
    await expect(inherited.getByRole("button")).toHaveCount(0);
    await table.getByRole("button", { name: "Remove ci" }).click();
    await expect(table.getByRole("row")).toHaveCount(3);
  });

  test("gives a right; the one to see values is for people only", async ({ page }) => {
    const requests = platformRequests(page);
    await openStory(page, "routes-secrets--folder-access");
    await page.getByRole("button", { name: "Give Access" }).click();
    const dialog = page.getByRole("dialog", { name: "Give access to “/payments”" });
    await expect(dialog.getByRole("radio", { name: "Service Accounts" })).toBeVisible();
    await dialog.getByRole("combobox", { name: "Right" }).click();
    await page.getByRole("option", { name: "Reveal" }).click();
    await expect(dialog.getByRole("radio", { name: "Service Accounts" })).toHaveCount(0);
    await dialog.getByRole("radio", { name: "Teams" }).click();
    await dialog.getByRole("checkbox", { name: "Operations", exact: true }).check();
    await dialog.getByRole("switch", { name: "Include subteams" }).click();
    await dialog.getByRole("button", { name: "Give Access" }).click();
    await expect(toasts(page).getByText("Access was given.")).toBeVisible();
    await expect(page.getByRole("table", { name: "Who has access" })).toContainText("Operations");
    const post = requests.find((request) => request.method() === "POST");
    expect(post?.postDataJSON().data.attributes).toEqual({ right: "reveal", shouldIncludeSubteams: true });
  });
});

test("the pages speak German", async ({ page }) => {
  await openStory(page, "routes-secrets--secrets-in-german");
  await expect(page.getByText("Die Secret-Quelle „Ops vault“ hält den Inhalt dieses Ordners")).toBeVisible();
  await openStory(page, "routes-secrets--secret-in-german");
  await expect(page.getByRole("heading", { name: "Verwendet von" })).toBeVisible();
});

test.describe("the way to the pages", () => {
  test("the sidebar leads everybody to the secrets, and whoever manages them to the sources", async ({
    page,
  }) => {
    await openStory(page, "routes-secrets--secrets");
    const sidebar = page.getByRole("navigation", { name: "Main" });
    await expect(sidebar.getByRole("link", { name: "Secrets", exact: true })).toBeVisible();
    await sidebar.getByRole("link", { name: "Secret Sources" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Secret Sources" })).toBeVisible();

    await openStory(page, "routes-secrets--secrets-without-rights");
    await expect(sidebar.getByRole("link", { name: "Secrets", exact: true })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Secret Sources" })).toHaveCount(0);
  });

  test("the command New secret asks for the folder", async ({ page }) => {
    await openStory(page, "routes-secrets--create-secret");
    const dialog = page.getByRole("dialog", { name: "New Secret" });
    await dialog.getByRole("combobox", { name: "Folder" }).click();
    // The folder a source backs is read-only, so it is not offered.
    await expect(page.getByRole("option")).toHaveText(["/", "/mcp", "/payments", "/staging"]);
    await page.getByRole("option", { name: "/mcp" }).click();
    await dialog.getByLabel("Name").fill("NEW_TOKEN");
    await dialog.getByRole("textbox", { name: "Value" }).fill("story-new-value");
    await dialog.getByRole("button", { name: "Create Secret" }).click();
    await expect(dialog).toBeHidden();
    await contents(page, "/").getByRole("link", { name: "mcp" }).click();
    await expect(page.getByRole("link", { name: "NEW_TOKEN" })).toBeVisible();
  });
});

test.describe("importing a .env file", () => {
  test("says what became of each name and keeps no value", async ({ page }) => {
    await openStory(page, "routes-secrets--folder");
    await page.getByRole("button", { name: "More Actions" }).click();
    await page.getByRole("menuitem", { name: "Import .env" }).click();
    const dialog = page.getByRole("dialog", { name: "Import a .env file into “/payments”" });
    await dialog.getByRole("button", { name: "Import", exact: true }).click();
    await expect(dialog.getByText("Paste the content or choose a file.")).toBeVisible();
    await dialog.getByRole("textbox", { name: "Content" }).fill("lower=story-imported");
    await dialog.getByRole("button", { name: "Import", exact: true }).click();
    await expect(dialog.getByRole("alert")).toContainText("The name of entry 1 is not valid.");
    await dialog.getByLabel("Choose File").setInputFiles({
      name: ".env",
      mimeType: "text/plain",
      buffer: Buffer.from("STRIPE_API_KEY=story-imported\nPAYPAL_KEY=story-imported\n"),
    });
    await dialog.getByRole("button", { name: "Import", exact: true }).click();
    await expect(dialog.getByText("Created (1)")).toBeVisible();
    await expect(dialog.getByText("PAYPAL_KEY")).toBeVisible();
    await expect(dialog.getByText("Left alone (1)")).toBeVisible();
    await expectSettledAccessible(page);
    await dialog.getByRole("button", { name: "Done" }).click();
    await expect(page.getByRole("button", { name: "More Actions" })).toBeFocused();
    await expect(page.getByRole("link", { name: "PAYPAL_KEY" })).toBeVisible();
    expect(await keptByPage(page)).not.toContain("story-imported");
  });
});
