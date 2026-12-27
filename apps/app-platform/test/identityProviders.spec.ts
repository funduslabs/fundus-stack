import type { Page, Request } from "playwright/test";
import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import { expectSettledAccessible } from "./support/expectSettledAccessible.ts";
import { toasts } from "./support/toasts.ts";

const API = "/api/platform/v1";
/** The provider the stories' organization signs in with. */
const ENTRA = "01900000-0010-7656-8e74-726100000000";
/** The client secret the admin types; the platform never answers with it. */
const SECRET = "story-client-secret-4711";

/** Every request to the platform API the page sends from now on. */
function platformRequests(page: Page): Request[] {
  const requests: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith(API)) requests.push(request);
  });
  return requests;
}

/** The writes of the page to the identity providers, method and body. */
function writesOf(requests: readonly Request[]): { method: string; body: unknown }[] {
  return requests
    .filter((request) => new URL(request.url()).pathname.startsWith(`${API}/identity-providers`))
    .filter((request) => request.method() !== "GET")
    .map((request) => ({ method: request.method(), body: request.postDataJSON() }));
}

/** Fails if the secret is anywhere in the page: as text or as the value of a field. */
async function expectNoSecret(page: Page): Promise<void> {
  expect(await page.content()).not.toContain(SECRET);
  const values = await page
    .locator("input")
    .evaluateAll((inputs) => inputs.map((input) => (input instanceof HTMLInputElement ? input.value : "")));
  expect(values).not.toContain(SECRET);
}

test("a member without platform.manage_identity_providers neither sees nor opens the screens", async ({
  page,
}) => {
  await openStory(page, "routes-identity-providers--identity-providers-as-member");
  await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
  await expect(page.locator('a[href="/organization/identity-providers"]')).toHaveCount(0);
});

test("an organization without providers is told how to start", async ({ page }) => {
  await openStory(page, "routes-identity-providers--identity-providers-empty");
  await expect(page.getByText("No identity providers yet")).toBeVisible();
});

test("the list names each provider as a link, with its issuer, client ID and status", async ({ page }) => {
  await openStory(page, "routes-identity-providers--identity-providers");
  const link = page.getByRole("link", { name: "Kestrel Entra ID" });
  await expect(link).toHaveAttribute("href", `/organization/identity-providers/${ENTRA}`);
  const row = page.getByRole("row").filter({ has: link });
  await expect(row.getByText("https://login.microsoftonline.com/kestrel/v2.0")).toBeVisible();
  await expect(row.getByText("Active")).toBeVisible();
  const okta = page.getByRole("row").filter({ has: page.getByRole("link", { name: "Partner Okta" }) });
  await expect(okta.getByText("Disabled")).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Identity Providers" }),
  ).toBeVisible();
  await expectSettledAccessible(page);
});

test("an admin adds a provider with its secret and never sees the secret again", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-identity-providers--identity-providers");

  await page.getByRole("button", { name: "Add Identity Provider" }).click();
  const dialog = page.getByRole("dialog", { name: "Add Identity Provider" });
  await dialog.getByRole("button", { name: "Add Provider" }).click();
  await expect(dialog.getByText("Enter a name.")).toBeVisible();
  await expect(dialog.getByText("Enter the client secret.")).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Name" })).toBeFocused();
  await expectSettledAccessible(page);

  await dialog.getByRole("textbox", { name: "Name" }).fill("Acme Okta");
  await dialog.getByRole("textbox", { name: "Issuer URL" }).fill("https://acme.okta.example");
  await dialog.getByRole("textbox", { name: "Client ID" }).fill("0oaacme");
  const secret = dialog.getByLabel("Client secret");
  await expect(secret).toHaveAttribute("type", "password");
  await secret.fill(SECRET);
  await dialog.getByRole("textbox", { name: "Email domains" }).fill("Acme.example, acme.test");
  await dialog.getByRole("button", { name: "Add Provider" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Acme Okta" })).toBeVisible();
  await expect(toasts(page).getByText("The identity provider was added.")).toBeVisible();
  expect(writesOf(requests)).toEqual([
    {
      method: "POST",
      body: {
        data: {
          type: "identity-providers",
          attributes: {
            name: "Acme Okta",
            issuer: "https://acme.okta.example",
            clientId: "0oaacme",
            clientSecret: SECRET,
            scopes: ["openid", "email", "profile"],
            emailDomains: ["acme.example", "acme.test"],
          },
        },
      },
    },
  ]);
  // The detail page: the redirect URI to register, when the secret was set, never the secret.
  await expect(
    page.getByText("https://kestrel.funduscloud.com/api/platform/v1/auth/sso/callback"),
  ).toBeVisible();
  await expect(page.getByText(/^Set, last changed /u)).toBeVisible();
  await expectNoSecret(page);

  // The edit form starts with an empty field that would replace the secret.
  await page.getByRole("button", { name: "Edit" }).click();
  const edit = page.getByRole("dialog", { name: "Edit Identity Provider" });
  await expect(edit.getByLabel("Replace secret")).toHaveValue("");
  await expectNoSecret(page);
  await edit.getByRole("textbox", { name: "Name" }).fill("Acme SSO");
  await edit.getByRole("button", { name: "Save Changes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Acme SSO" })).toBeVisible();
  // Saved without the secret field: the current secret stays.
  expect(writesOf(requests)[1]?.body).not.toHaveProperty("data.attributes.clientSecret");

  // The list.
  await page.getByRole("link", { name: "Identity Providers" }).first().click();
  await expect(page.getByRole("link", { name: "Acme SSO" })).toBeVisible();
  await expectNoSecret(page);
});

test("a typed secret replaces the provider's secret; an empty one keeps it", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-identity-provider--identity-provider");
  await page.getByRole("button", { name: "Edit" }).click();
  const edit = page.getByRole("dialog", { name: "Edit Identity Provider" });
  await expect(edit.getByRole("textbox", { name: "Name" })).toHaveValue("Kestrel Entra ID");
  await edit.getByLabel("Replace secret").fill(SECRET);
  await edit.getByRole("button", { name: "Save Changes" }).click();

  await expect(toasts(page).getByText("The identity provider was saved.")).toBeVisible();
  expect(writesOf(requests)).toEqual([
    expect.objectContaining({
      method: "PATCH",
      body: expect.objectContaining({
        data: expect.objectContaining({ attributes: expect.objectContaining({ clientSecret: SECRET }) }),
      }),
    }),
  ]);
  await expectNoSecret(page);
});

test("a second provider with the same issuer and client ID is refused at those fields", async ({ page }) => {
  await openStory(page, "routes-identity-providers--add-identity-provider");
  const dialog = page.getByRole("dialog", { name: "Add Identity Provider" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Entra again");
  await dialog
    .getByRole("textbox", { name: "Issuer URL" })
    .fill("https://login.microsoftonline.com/kestrel/v2.0");
  await dialog.getByRole("textbox", { name: "Client ID" }).fill("6731de76-14a6-49ae-97bc-6eba6914391e");
  await dialog.getByLabel("Client secret").fill(SECRET);
  await dialog.getByRole("button", { name: "Add Provider" }).click();

  await expect(
    dialog.getByText("Another identity provider already uses this issuer and client ID."),
  ).toHaveCount(2);
  await expect(dialog.getByRole("textbox", { name: "Issuer URL" })).toBeFocused();
});

test("an issuer the platform refuses is marked at the issuer", async ({ page }) => {
  await openStory(page, "routes-identity-providers--add-identity-provider-issuer-refused");
  const dialog = page.getByRole("dialog", { name: "Add Identity Provider" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("Somewhere");
  const issuer = dialog.getByRole("textbox", { name: "Issuer URL" });
  await issuer.fill("https://nothing.example");
  await dialog.getByRole("textbox", { name: "Client ID" }).fill("client");
  await dialog.getByLabel("Client secret").fill(SECRET);
  await dialog.getByRole("button", { name: "Add Provider" }).click();

  await expect(dialog.getByText("The platform does not accept this value.")).toBeVisible();
  await expect(issuer).toHaveAttribute("aria-invalid", "true");
});

test("an admin disables, enables and deletes a provider", async ({ page }) => {
  await openStory(page, "routes-identity-provider--identity-provider");
  await page.getByRole("button", { name: "Disable" }).click();
  await expect(toasts(page).getByText(/^The identity provider is disabled/u)).toBeVisible();
  await page.getByRole("button", { name: "Enable" }).click();
  await expect(toasts(page).getByText("The identity provider is enabled.")).toBeVisible();

  await page.getByRole("button", { name: "Delete" }).click();
  const confirm = page.getByRole("alertdialog", { name: "Delete this identity provider?" });
  await expect(confirm.getByText(/Kestrel Entra ID/u)).toBeVisible();
  await confirm.getByRole("button", { name: "Delete Identity Provider" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Identity Providers" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Kestrel Entra ID" })).toHaveCount(0);
});

test("the last active provider stays while single sign-on is enforced", async ({ page }) => {
  await openStory(page, "routes-identity-provider--identity-provider-required");
  await page.getByRole("button", { name: "Disable" }).click();
  const toast = toasts(page).filter({ hasText: "The identity provider could not be changed." });
  await expect(toast.getByText(/needs at least one active identity provider/u)).toBeVisible();
  await expect(page.getByRole("button", { name: "Disable" })).toBeVisible();
});

test("the page has a way back to the list, and a missing provider says so", async ({ page }) => {
  await openStory(page, "routes-identity-provider--identity-provider-not-found");
  await expect(page.getByText("This identity provider does not exist or was deleted.")).toBeVisible();
  await page.getByRole("link", { name: "Identity Providers" }).first().click();
  await expect(page.getByRole("link", { name: "Kestrel Entra ID" })).toBeVisible();
});

test("an admin tests a provider and every check passes, without changing it", async ({ page }) => {
  const requests = platformRequests(page);
  await openStory(page, "routes-identity-provider--identity-provider");
  await page.getByRole("button", { name: "Test", exact: true }).click();
  await expect(page.getByText("Every check passed. Members can sign in with this provider.")).toBeVisible();
  const checks = page.getByLabel("Checks");
  for (const check of ["Discovery document", "Issuer", "Endpoints", "Signing keys"]) {
    await expect(checks.getByText(check, { exact: true })).toBeVisible();
  }
  await expect(checks.getByText("Passed", { exact: true })).toHaveCount(4);
  expect(writesOf(requests)).toEqual([{ method: "POST", body: null }]);
  expect(new URL(requests.find((request) => request.method() === "POST")?.url() ?? "").pathname).toBe(
    `${API}/identity-providers/${ENTRA}/test`,
  );
  await expectSettledAccessible(page);
});

test("a failed test shows which checks failed and why", async ({ page }) => {
  await openStory(page, "routes-identity-provider--identity-provider-test-failed");
  await page.getByRole("button", { name: "Test", exact: true }).click();
  await expect(
    page.getByText("The provider failed the test. Fix what is marked below, then test again."),
  ).toBeVisible();
  const checks = page.getByLabel("Checks");
  await expect(checks.getByText("Failed", { exact: true })).toHaveCount(2);
  await expect(checks.getByText("Passed", { exact: true })).toHaveCount(2);
  await expect(
    checks.getByText("The discovery document names another issuer than the issuer URL of this provider."),
  ).toBeVisible();
  await expect(checks.getByText("The key set has no public key that can verify a sign-in.")).toBeVisible();
  await expectSettledAccessible(page);
});

test("an unreachable provider fails the first check, and the others are not checked", async ({ page }) => {
  await openStory(page, "routes-identity-provider--identity-provider-test-unreachable");
  await page.getByRole("button", { name: "Test", exact: true }).click();
  const checks = page.getByLabel("Checks");
  await expect(
    checks.getByText("The provider could not be reached, or it did not answer with the document."),
  ).toBeVisible();
  await expect(checks.getByText("Not checked", { exact: true })).toHaveCount(3);
});
