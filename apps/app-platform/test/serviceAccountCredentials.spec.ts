import { expect, expectAccessible, openStory, test } from "@fundusstack/module-sdk/playwright";

/** A public EC key (P-256) as a JWK, and the private member that must not go with it. */
const PUBLIC_KEY = {
  kty: "EC",
  crv: "P-256",
  x: "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU",
  y: "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
};
const PRIVATE_MEMBER = { d: "jpsQnnGQmL-YBIffH1136cspYG6-0iY7X1fCE9-E9LI" };

test("an admin creates a client secret, sees it once, registers a public key and revokes both", async ({
  page,
}) => {
  await openStory(page, "routes--service-account");
  await expect(page.getByRole("heading", { level: 1, name: "ci" })).toBeVisible();
  await expect(page.getByText("Client ID", { exact: true })).toBeVisible();
  const credentials = page.getByRole("table", { name: "Client credentials of ci" });
  await expect(credentials.getByRole("row", { name: /deploy/u })).toBeVisible();

  await page.getByRole("button", { name: "Create secret" }).click();
  const create = page.getByRole("dialog", { name: "Create secret" });
  await create.getByRole("textbox", { name: "Name" }).fill("pipeline");
  await create.getByRole("button", { name: "Create secret" }).click();

  const shown = page.getByRole("dialog", { name: "Copy the new secret" });
  await expect(shown.getByRole("textbox", { name: "Secret" })).toHaveValue("fcs_story_secret_shown_once");
  await expect(shown.getByRole("textbox", { name: "Secret" })).toBeFocused();
  await expectAccessible(page);
  await shown.getByRole("button", { name: "Done" }).click();
  await expect(shown).toBeHidden();
  await expect(credentials.getByRole("row", { name: /pipeline.*Client secret/u })).toBeVisible();
  // The secret is gone with the dialog: neither the page nor a new dialog shows it again.
  await expect(page.getByText("fcs_story_secret_shown_once")).toHaveCount(0);
  await page.getByRole("button", { name: "Create secret" }).click();
  await expect(
    page.getByRole("dialog", { name: "Create secret" }).getByRole("textbox", { name: "Name" }),
  ).toHaveValue("");
  await page.getByRole("dialog", { name: "Create secret" }).getByRole("button", { name: "Cancel" }).click();
  await expect(page.locator("input[readonly]")).toHaveCount(0);

  // Two credentials are open: revoke the old one before registering a key.
  await page.getByRole("button", { name: "Revoke deploy" }).click();
  await page
    .getByRole("alertdialog", { name: "Revoke deploy?" })
    .getByRole("button", { name: "Revoke" })
    .click();
  await expect(credentials.getByRole("row", { name: /deploy/u })).toHaveCount(0);

  await page.getByRole("button", { name: "Register public key" }).click();
  const register = page.getByRole("dialog", { name: "Register public key" });
  await register.getByRole("textbox", { name: "Name" }).fill("ci-key");
  await register.getByLabel("Public key (JWK)").fill(JSON.stringify({ ...PUBLIC_KEY, ...PRIVATE_MEMBER }));
  await register.getByRole("button", { name: "Register key" }).click();
  await expect(register.getByText(/without its private members/u)).toBeVisible();
  await register.getByLabel("Public key (JWK)").fill(JSON.stringify(PUBLIC_KEY));
  await register.getByRole("button", { name: "Register key" }).click();
  await expect(register).toBeHidden();
  await expect(credentials.getByRole("row", { name: /ci-key.*Public key/u })).toBeVisible();

  for (const name of ["pipeline", "ci-key"]) {
    await page.getByRole("button", { name: `Revoke ${name}` }).click();
    await page
      .getByRole("alertdialog", { name: `Revoke ${name}?` })
      .getByRole("button", { name: "Revoke" })
      .click();
    await expect(credentials.getByRole("row", { name: new RegExp(name, "u") })).toHaveCount(0);
  }
  await expect(page.getByText("No client credentials")).toBeVisible();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
  await expectAccessible(page);
});
