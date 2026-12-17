import { composeStories } from "@storybook/react-vite";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as routeStories from "./routes.stories.tsx";

afterEach(cleanup);

const { Home, HomeAsMember, OrganizationSettingsInGerman } = composeStories(routeStories);

/** Boots the console of a route story and waits for its page. */
async function boot(Story: typeof Home, heading: string) {
  await Story.load();
  render(<Story />);
  await screen.findByRole("heading", { level: 1, name: heading }, { timeout: 5000 });
}

/** Opens the command menu with Ctrl+K. */
function openWithKeyboard() {
  act(() => void fireEvent.keyDown(document, { key: "k", ctrlKey: true }));
  return screen.getByRole("dialog", { name: "Command menu" });
}

/** The texts of the options under a group heading. */
function optionsOf(group: string): string[] {
  const element = screen.getByRole("group", { name: group });
  return within(element)
    .getAllByRole("option")
    .map((option) => option.textContent ?? "");
}

/** Types into the menu's search. */
function type(text: string) {
  fireEvent.change(screen.getByRole("combobox"), { target: { value: text } });
}

describe("the command menu", () => {
  it("opens from the header and with Ctrl+K, with actions, pages and the account of the owner", async () => {
    await boot(Home, "Welcome, Ada");
    fireEvent.click(screen.getByRole("button", { name: "Search or run a command" }));
    expect(screen.getByRole("dialog", { name: "Command menu" })).toBeTruthy();
    expect(optionsOf("Actions")).toEqual([
      "Invite user",
      "Create team",
      "Create role",
      "Create service account",
      "Create webhook",
      "Create notebookNotes",
    ]);
    expect(optionsOf("Go to")).toEqual([
      "Overview",
      "NotebooksNotes",
      "Shared with meNotes",
      "TemplatesNotes",
      "ServersMCP Gateway",
      "ConnectionsMCP Gateway",
      "PoliciesMCP Gateway",
      "Audit logMCP Gateway",
      "SourcesConnector",
      "SyncsConnector",
      "UsersOrganization",
      "TeamsOrganization",
      "RolesOrganization",
      "PermissionsOrganization",
      "Service accountsOrganization",
      "Organization settingsOrganization",
      "ProductsOrganization",
      "ApplicationsOrganization",
      "Customer servicesOrganization",
      "Certificate authorityOrganization",
      "WebhooksOrganization",
    ]);
    expect(optionsOf("Account")).toEqual(["Profile", "My applications", "Sign out"]);
    act(() => void fireEvent.keyDown(document, { key: "k", ctrlKey: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    openWithKeyboard();
  });

  it("offers a member only what their permissions allow", async () => {
    await boot(HomeAsMember, "Welcome, Bob");
    openWithKeyboard();
    expect(optionsOf("Actions")).toEqual(["Create notebookNotes"]);
    expect(optionsOf("Go to")).toEqual([
      "Overview",
      "NotebooksNotes",
      "Shared with meNotes",
      "TemplatesNotes",
      "UsersOrganization",
      "TeamsOrganization",
    ]);
    type("ad");
    await screen.findByRole("group", { name: "Users" });
    expect(screen.queryByRole("group", { name: "Roles" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Webhooks" })).toBeNull();
  });

  it("searches the platform and opens what it finds", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("ad");
    await screen.findByRole("group", { name: "Roles" });
    expect(optionsOf("Users")).toContain("Adaada@kestrel.example");
    expect(optionsOf("Roles")[0]).toMatch(/^Admin/u);
    // The actions are filtered too: "ad" starts none of their words.
    expect(screen.queryByRole("group", { name: "Actions" })).toBeNull();
    expect(screen.queryByRole("group", { name: "Go to" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: /^Admin/u }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await screen.findByRole("heading", { level: 1, name: "Admin" });
  });

  it("filters the actions and pages by what the user types", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("team");
    expect(optionsOf("Actions")).toEqual(["Create team"]);
    expect(optionsOf("Go to")).toEqual(["TeamsOrganization"]);
    type("cre ser");
    expect(optionsOf("Actions")).toEqual(["Create service account"]);
    type("new");
    expect(optionsOf("Actions")).toEqual([
      "Invite user",
      "Create team",
      "Create role",
      "Create service account",
      "Create webhook",
      "Create notebookNotes",
    ]);
  });

  it("runs an action: opens the page and its dialog, once", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("invite");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    const dialog = await screen.findByRole("dialog", { name: "Invite a user" });
    expect(screen.getByRole("heading", { level: 1, name: "Users", hidden: true })).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await screen.findByRole("heading", { level: 1, name: "Users" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("runs a product's command with the action of its manifest", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("notebook");
    fireEvent.click(screen.getByRole("option", { name: /^Create notebook/u }));
    await screen.findByRole("dialog", { name: "Create notebook" });
    expect(screen.getByRole("heading", { level: 1, name: "Notebooks", hidden: true })).toBeTruthy();
  });

  it("opens an application in its list, searched for its name", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("claude");
    await screen.findByRole("group", { name: "Applications" });
    fireEvent.click(screen.getByRole("option", { name: /^Claude Desktop/u }));
    await screen.findByRole("heading", { level: 1, name: "Applications" });
    expect((await screen.findByDisplayValue("Claude Desktop")).getAttribute("type")).toBe("search");
  });

  it("says when nothing matches", async () => {
    await boot(Home, "Welcome, Ada");
    openWithKeyboard();
    type("zzzz");
    expect(await screen.findByText("No results.", { selector: "p" })).toBeTruthy();
  });

  it("speaks German", async () => {
    await boot(OrganizationSettingsInGerman, "Organisationseinstellungen");
    fireEvent.click(screen.getByRole("button", { name: "Suchen oder Befehl ausführen" }));
    expect(screen.getByRole("dialog", { name: "Befehlsmenü" })).toBeTruthy();
    expect(optionsOf("Aktionen")).toContain("Benutzer einladen");
    expect(optionsOf("Gehe zu")).toContain("BenutzerOrganisation");
    expect(optionsOf("Konto")).toEqual(["Profil", "Meine Anwendungen", "Abmelden"]);
  });
});
