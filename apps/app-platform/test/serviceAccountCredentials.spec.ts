import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Page, Request } from "playwright/test";
import { chooseRowAction } from "./support/chooseRowAction.ts";

/** A public EC key (P-256) as a JWK, and the private member that must not go with it. */
const PUBLIC_KEY = {
  kty: "EC",
  crv: "P-256",
  x: "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
  y: "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
};
const PRIVATE_MEMBER = { d: "jpsQnnGQmL-YBIffH1136cspYG6-0iY7X1fCE9-E9LI" };

const CREDENTIALS =
  "/api/platform/v1/organization/service-accounts/01900000-0004-7636-8900-000000000000/service-account-credentials";

/** Every change (anything but `GET`) the page sends to the platform API from now on. */
function recordChanges(page: Page): Request[] {
  const changes: Request[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/") && request.method() !== "GET")
      changes.push(request);
  });
  return changes;
}

/** What the query and mutation caches of the console's shared query client hold, as JSON. */
function cachedData(page: Page): Promise<string> {
  return page.evaluate(() => {
    const { queryClient } = Reflect.get(window, "storyHost") as {
      queryClient: {
        getQueryCache(): { getAll(): { state: { data: unknown } }[] };
        getMutationCache(): { getAll(): { state: { data: unknown } }[] };
      };
    };
    return JSON.stringify([
      queryClient
        .getQueryCache()
        .getAll()
        .map((query) => query.state.data),
      queryClient
        .getMutationCache()
        .getAll()
        .map((mutation) => mutation.state.data),
    ]);
  });
}

test("an admin creates a client secret, sees it once, registers a public key and revokes both", async ({
  page,
}) => {
  const changes = recordChanges(page);
  await openStory(page, "routes-service-account--service-account");
  await expect(page.getByRole("heading", { level: 1, name: "ci" })).toBeVisible();
  await expect(page.getByText("Client ID", { exact: true })).toBeVisible();
  const credentials = page.getByRole("table", { name: "Client credentials of ci" });
  await expect(credentials.getByRole("row", { name: /deploy/u })).toBeVisible();

  await page.getByRole("button", { name: "Create Secret" }).click();
  const create = page.getByRole("dialog", { name: "Create Secret" });
  await create.getByRole("textbox", { name: "Name" }).fill("pipeline");
  await create.getByRole("button", { name: "Create Secret" }).click();

  const shown = page.getByRole("dialog", { name: "Copy the New Secret" });
  await expect(shown.getByRole("textbox", { name: "Secret" })).toHaveValue("fcs_story_secret_shown_once");
  await expect(shown.getByRole("textbox", { name: "Secret" })).toBeFocused();
  // Neither query nor mutation cache of the shared client holds the secret.
  expect(await cachedData(page)).not.toContain("fcs_story_secret_shown_once");
  await expectAccessible(page);
  await shown.getByRole("button", { name: "Done" }).click();
  await expect(shown).toBeHidden();
  await expect(credentials.getByRole("row", { name: /pipeline.*Client secret/u })).toBeVisible();
  // The secret is gone with the dialog: neither the page nor a new dialog shows it again.
  await expect(page.getByText("fcs_story_secret_shown_once")).toHaveCount(0);
  await page.getByRole("button", { name: "Create Secret" }).click();
  await expect(
    page.getByRole("dialog", { name: "Create Secret" }).getByRole("textbox", { name: "Name" }),
  ).toHaveValue("");
  await page.getByRole("dialog", { name: "Create Secret" }).getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("input[readonly]")).toHaveCount(0);

  // Two credentials are open: revoke the old one before registering a key.
  await chooseRowAction(page, "deploy", "Revoke");
  await page
    .getByRole("alertdialog", { name: "Revoke “deploy”?" })
    .getByRole("button", { name: "Revoke" })
    .click();
  await expect(credentials.getByRole("row", { name: /deploy/u })).toHaveCount(0);

  await page.getByRole("button", { name: "Register Public Key" }).click();
  const register = page.getByRole("dialog", { name: "Register Public Key" });
  await register.getByRole("textbox", { name: "Name" }).fill("ci-key");
  await register.getByLabel("Public key (JWK)").fill(JSON.stringify({ ...PUBLIC_KEY, ...PRIVATE_MEMBER }));
  await register.getByRole("button", { name: "Register Key" }).click();
  await expect(register.getByText(/without its private members/u)).toBeVisible();
  // Refused before it is sent: the platform never sees the private key.
  expect(
    changes.filter((request) => request.url().endsWith(CREDENTIALS)).map((request) => request.postDataJSON()),
  ).toEqual([
    { data: { type: "service-account-credentials", attributes: { kind: "secret", name: "pipeline" } } },
  ]);
  await register.getByLabel("Public key (JWK)").fill(JSON.stringify(PUBLIC_KEY));
  await register.getByRole("button", { name: "Register Key" }).click();
  await expect(register).toBeHidden();
  await expect(credentials.getByRole("row", { name: /ci-key.*Public key/u })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Secret" })).toHaveCount(0);
  expect(changes.at(-1)?.postDataJSON()).toEqual({
    data: {
      type: "service-account-credentials",
      attributes: { kind: "key", name: "ci-key", publicKey: PUBLIC_KEY },
    },
  });

  for (const name of ["pipeline", "ci-key"]) {
    await chooseRowAction(page, name, "Revoke");
    await page
      .getByRole("alertdialog", { name: `Revoke “${name}”?` })
      .getByRole("button", { name: "Revoke" })
      .click();
    await expect(credentials.getByRole("row", { name: new RegExp(name, "u") })).toHaveCount(0);
  }
  await expect(page.getByText("No client credentials")).toBeVisible();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expectAccessible(page);
  expect(
    changes
      .filter((request) => request.method() === "DELETE")
      .map((request) => new URL(request.url()).pathname.replace(`${CREDENTIALS}/`, "")),
  ).toEqual([
    "01900000-001d-7646-8570-6c6f79000000",
    "01900000-001d-76e6-8577-000000000001",
    "01900000-001d-76e6-8577-000000000002",
  ]);
});

test("focus returns to the button that opened a dialog, or to Create secret once its row is gone", async ({
  page,
}) => {
  await openStory(page, "routes-service-account--service-account");
  const create = page.getByRole("button", { name: "Create Secret" });
  await create.focus();
  await create.click();
  await page.getByRole("dialog", { name: "Create Secret" }).getByRole("button", { name: "Cancel" }).click();
  await expect(create).toBeFocused();

  await create.click();
  const dialog = page.getByRole("dialog", { name: "Create Secret" });
  await dialog.getByRole("textbox", { name: "Name" }).fill("pipeline");
  await dialog.getByRole("button", { name: "Create Secret" }).click();
  await page
    .getByRole("dialog", { name: "Copy the New Secret" })
    .getByRole("button", { name: "Done" })
    .click();
  for (const name of ["deploy", "pipeline"]) {
    await chooseRowAction(page, name, "Revoke");
    await page
      .getByRole("alertdialog", { name: `Revoke “${name}”?` })
      .getByRole("button", { name: "Revoke" })
      .click();
  }
  await expect(page.getByText("No client credentials")).toBeVisible();
  await expect(create).toBeFocused();
});
