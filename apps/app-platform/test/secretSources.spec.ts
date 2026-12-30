import type { Page, Request } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

/** Every request to the secret sources the page sends from now on. */
function sourceRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/platform/v1/secret-sources")) requests.push(request);
  });
  return requests;
}

test("the list shows status and the number of folders of each source", async ({ page }) => {
  await openStory(page, "routes-secret-sources--secret-sources");
  const table = page.getByRole("table", { name: "Secret Sources" });
  const vault = table.getByRole("row").filter({ hasText: "ops-vault" });
  await expect(vault).toContainText("Connected");
  await expect(vault.getByRole("cell").last()).toHaveText("1");
  const legacy = table.getByRole("row").filter({ hasText: "legacy-vault" });
  await expect(legacy).toContainText("Unavailable");
  await expect(legacy.getByRole("cell").last()).toHaveText("0");
  await vault.getByRole("link", { name: "Ops vault" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ops vault" })).toBeVisible();
});

test("a member neither sees nor opens the sources", async ({ page }) => {
  await openStory(page, "routes-secret-sources--secret-sources-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
});

test("a new source is checked, registered and opened with its state", async ({ page }) => {
  const requests = sourceRequests(page);
  await openStory(page, "routes-secret-sources--create-secret-source");
  const dialog = page.getByRole("dialog", { name: "New Source" });
  const submit = dialog.getByRole("button", { name: "Register Source" });
  await submit.click();
  await expect(dialog.getByText("Enter a name.")).toBeVisible();
  await expect(dialog.getByText("Use lowercase letters", { exact: false })).toBeVisible();
  await expect(dialog.getByText("Enter a URL that starts with https://.")).toBeVisible();
  await dialog.getByLabel("Name").fill("Team vault");
  await dialog.getByLabel("Slug").fill("ops-vault");
  await dialog.getByLabel("URL", { exact: false }).first().fill("https://team.kestrel.example");
  await submit.click();
  await expect(dialog.getByText("Another secret source has this slug.")).toBeVisible();
  await dialog.getByLabel("Slug").fill("team-vault");
  await expect(dialog.getByText("Another secret source has this slug.")).toHaveCount(0);
  await dialog.getByRole("switch", { name: "Client certificate (mTLS)" }).click();
  // It opens above the form, which keeps its entries and gets the focus back.
  const open = dialog.getByRole("button", { name: "Open the Certificate Authority" });
  await open.click();
  const authority = page.getByRole("dialog", { name: "Certificate Authority" });
  await expect(authority.getByText("CN=Fundus tenant", { exact: false })).toBeVisible();
  await expectSettledAccessible(page);
  await page.keyboard.press("Escape");
  await expect(authority).toHaveCount(0);
  await expect(open).toBeFocused();
  await expect(dialog.getByLabel("Slug")).toHaveValue("team-vault");
  await expectSettledAccessible(page);
  await submit.click();
  await expect(page.getByRole("heading", { level: 1, name: "Team vault" })).toBeVisible();
  await expect(page.getByText("Refuses the platform")).toBeVisible();
  const post = requests.findLast((request) => request.method() === "POST");
  expect(post?.postDataJSON()).toEqual({
    data: {
      type: "secret-sources",
      attributes: {
        slug: "team-vault",
        name: "Team vault",
        url: "https://team.kestrel.example",
        isMtlsEnabled: true,
        configurationUrl: null,
      },
    },
  });
});

test("a URL the platform refuses is named at its field", async ({ page }) => {
  await openStory(page, "routes-secret-source--secret-source");
  await page.getByRole("button", { name: "Edit" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit “Ops vault”" });
  await expect(dialog.getByLabel("Slug")).toBeDisabled();
  await dialog.getByLabel("URL", { exact: false }).first().fill("http://vault.internal");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByText("The platform does not accept this URL.", { exact: false })).toBeVisible();
  await dialog.getByLabel("URL", { exact: false }).first().fill("https://vault2.kestrel.example");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(toasts(page).getByText("The secret source was changed.")).toBeVisible();
  await expect(page.getByText("https://vault2.kestrel.example")).toBeVisible();
});

test("the page tests the connection and shows folders and the configuration", async ({ page }) => {
  await openStory(page, "routes-secret-source--secret-source");
  await expect(page.getByText("The source answers the platform.")).toBeVisible();
  await expect(page.getByText("contract version 1.0.0", { exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: "Configure Connection" })).toHaveAttribute(
    "href",
    "https://vault.kestrel.example/ui",
  );
  await expect(page.getByRole("link", { name: "/payments/db" })).toBeVisible();
  const requests = sourceRequests(page);
  await page.getByRole("button", { name: "Test Connection" }).click();
  await expect.poll(() => requests.filter((request) => request.url().endsWith("/test")).length).toBe(1);
});

test("a source in use lists the consumers, one without folders goes", async ({ page }) => {
  await openStory(page, "routes-secret-source--secret-source");
  await page.getByRole("button", { name: "Delete" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Remove “Ops vault”?" });
  await dialog.getByRole("button", { name: "Remove Source" }).click();
  await expect(dialog.getByText("gateway/server:123")).toBeVisible();

  await openStory(page, "routes-secret-source--secret-source-unavailable");
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Remove Source" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Secret Sources" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ops vault" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Legacy vault" })).toHaveCount(0);
});
