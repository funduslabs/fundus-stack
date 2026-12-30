import { expect, openStory, test } from "@fundusstack/module-sdk/playwright";
import type { Locator, Page } from "playwright/test";

const ALL_ACTIONS = [
  "Invite User",
  "Create Team",
  "Create Role",
  "Create Service Account",
  "Create Webhook",
  "Create Identity Provider",
  "New Secret",
  "New Source",
  "Show Certificate Authority",
  "Create notebookNotes",
];

/** Opens the console of a route story and waits for its page. */
async function boot(page: Page, id: string, heading: string): Promise<void> {
  await openStory(page, id);
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
}

/** Opens the command menu with Ctrl+K. */
async function openWithKeyboard(page: Page): Promise<Locator> {
  await page.keyboard.press("Control+k");
  const menu = page.getByRole("dialog", { name: "Command Menu" });
  await expect(menu).toBeVisible();
  return menu;
}

/** The options under a group heading. */
const optionsOf = (page: Page, group: string): Locator =>
  page.getByRole("group", { name: group }).getByRole("option");

/** Types into the menu's search. */
const type = (page: Page, text: string): Promise<void> => page.getByRole("combobox").fill(text);

test("the command menu opens from the header and with Ctrl+K, with actions, pages and the account of the owner", async ({
  page,
}) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await page.getByRole("button", { name: "Search or run a command" }).click();
  await expect(page.getByRole("dialog", { name: "Command Menu" })).toBeVisible();
  await expect(optionsOf(page, "Actions")).toHaveText(ALL_ACTIONS);
  await expect(optionsOf(page, "Go to")).toHaveText([
    "Overview",
    "NotebooksNotes",
    "Shared with meNotes",
    "TemplatesNotes",
    "ServersGateway",
    "ConnectionsGateway",
    "PoliciesGateway",
    "Audit logGateway",
    "SourcesConnector",
    "SyncsConnector",
    "UsersOrganization",
    "TeamsOrganization",
    "RolesOrganization",
    "PermissionsOrganization",
    "Service AccountsOrganization",
    "SecretsOrganization",
    "Secret SourcesOrganization",
    "Organization SettingsOrganization",
    "Product SettingsOrganization",
    "Identity ProvidersOrganization",
    "ApplicationsOrganization",
    "Modules and ServicesOrganization",
    "WebhooksOrganization",
    "GeneralOrganization Settings",
    "Custom LogoOrganization Settings",
    "Sign-inOrganization Settings",
    "NotesProduct Settings",
    "GatewayProduct Settings",
    "ConnectorProduct Settings",
  ]);
  await expect(optionsOf(page, "Account")).toHaveText(["Profile", "My Applications", "Sign Out"]);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await openWithKeyboard(page);
});

test("the command menu offers a member only what their permissions allow", async ({ page }) => {
  await boot(page, "routes-home--home-as-member", "Welcome, Bob");
  await openWithKeyboard(page);
  await expect(optionsOf(page, "Actions")).toHaveText(["Create notebookNotes"]);
  await expect(optionsOf(page, "Go to")).toHaveText([
    "Overview",
    "NotebooksNotes",
    "Shared with meNotes",
    "TemplatesNotes",
    "UsersOrganization",
    "TeamsOrganization",
    "SecretsOrganization",
  ]);
  await type(page, "ad");
  await expect(page.getByRole("group", { name: "Users" })).toBeVisible();
  await expect(page.getByRole("group", { name: "Roles" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Webhooks" })).toHaveCount(0);
});

test("the command menu searches the platform and opens what it finds", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "ad");
  await expect(page.getByRole("group", { name: "Roles" })).toBeVisible();
  await expect(optionsOf(page, "Users").filter({ hasText: "Adaada@kestrel.example" })).toHaveCount(1);
  await expect(optionsOf(page, "Roles").first()).toHaveText(/^Admin/u);
  // The actions are filtered too: "ad" starts none of their words.
  await expect(page.getByRole("group", { name: "Actions" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Go to" })).toHaveCount(0);
  await page.getByRole("option", { name: /^Admin/u }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: "Admin" })).toBeVisible();
});

test("the command menu filters the actions and pages by what the user types", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "team");
  await expect(optionsOf(page, "Actions")).toHaveText(["Create Team"]);
  await expect(optionsOf(page, "Go to")).toHaveText(["TeamsOrganization"]);
  await type(page, "cre ser");
  await expect(optionsOf(page, "Actions")).toHaveText(["Create Service Account"]);
  await type(page, "new");
  await expect(optionsOf(page, "Actions")).toHaveText(
    ALL_ACTIONS.filter((action) => action !== "Show Certificate Authority"),
  );
});

test("an action of the command menu opens the page and its dialog, once", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "invite");
  await page.getByRole("combobox").press("Enter");
  const dialog = page.getByRole("dialog", { name: "Invite a User" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Users", includeHidden: true })).toBeAttached();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the command menu runs a product's command with the action of its manifest", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "notebook");
  await page.getByRole("option", { name: /^Create notebook/u }).click();
  await expect(page.getByRole("dialog", { name: "Create notebook" })).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 1, name: "Notebooks", includeHidden: true }),
  ).toBeAttached();
});

test("the command menu opens an application in its list, searched for its name", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "claude");
  await expect(page.getByRole("group", { name: "Applications" })).toBeVisible();
  await page.getByRole("option", { name: /^Claude Desktop/u }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Applications" })).toBeVisible();
  await expect(page.getByRole("searchbox")).toHaveValue("Claude Desktop");
});

test("the command menu says when nothing matches", async ({ page }) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "zzzz");
  await expect(page.locator("p", { hasText: "No results." })).toBeVisible();
});

test("the command menu speaks German", async ({ page }) => {
  await boot(
    page,
    "routes-organization-settings--organization-settings-in-german",
    "Organisationseinstellungen",
  );
  await page.getByRole("button", { name: "Suchen oder Befehl ausführen" }).click();
  await expect(page.getByRole("dialog", { name: "Befehlsmenü" })).toBeVisible();
  await expect(optionsOf(page, "Aktionen").filter({ hasText: /^Benutzer einladen$/u })).toHaveCount(1);
  await expect(optionsOf(page, "Gehe zu").filter({ hasText: /^BenutzerOrganisation$/u })).toHaveCount(1);
  await expect(optionsOf(page, "Konto")).toHaveText(["Profil", "Meine Anwendungen", "Abmelden"]);
});

test("the command menu opens the certificate authority above the page of the modules and services", async ({
  page,
}) => {
  await boot(page, "routes-home--home", "Welcome, Ada");
  await openWithKeyboard(page);
  await type(page, "certificate");
  await page.getByRole("option", { name: "Show Certificate Authority" }).click();
  await expect(page.getByRole("dialog", { name: "Certificate Authority" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { level: 1, name: "Modules and Services" })).toBeVisible();
});

test("the command menu opens the account above the current page", async ({ page }) => {
  await boot(page, "routes-users--users", "Users");
  await openWithKeyboard(page);
  await type(page, "my applications");
  await page.getByRole("option", { name: "My Applications" }).click();
  await expect(
    page.getByRole("dialog", { name: "Account" }).getByRole("heading", { level: 2, name: "My Applications" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { level: 1, name: "Users" })).toBeVisible();
});
