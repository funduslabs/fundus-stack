import { composeStories } from "@storybook/react-vite";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as routeStories from "./routes.stories.tsx";

afterEach(cleanup);

const { Home, HomeAsMember, OrganizationSettings, UnavailableModule } = composeStories(routeStories);

/** The product switcher's name: the selected area's name, then what the button does. */
const SWITCH_PRODUCT = /, switch product$/u;

/** Boots the console of a route story and waits for its page. */
async function boot(Story: typeof Home, heading: string) {
  await Story.load();
  render(<Story />);
  await screen.findByRole("heading", { level: 1, name: heading }, { timeout: 5000 });
}

/** The texts of the links in the sidebar. */
function sidebarLinks(): string[] {
  return within(screen.getByRole("navigation", { name: "Main" }))
    .getAllByRole("link")
    .map((link) => link.textContent ?? "");
}

/** Opens a menu of the top bar by its button's name; the menu has the same name. */
function openMenu(name: string | RegExp) {
  fireEvent.pointerDown(within(screen.getByRole("banner")).getByRole("button", { name }), {
    button: 0,
    ctrlKey: false,
  });
  return screen.getByRole("menu", { name });
}

/** The texts of a menu's items. */
function itemsOf(menu: HTMLElement): string[] {
  return within(menu)
    .getAllByRole("menuitem")
    .map((item) => item.textContent ?? "");
}

describe("the top bar", () => {
  it("has an organization menu with the organization's pages and a product switcher with the products", async () => {
    await boot(Home, "Welcome, Ada");
    expect(sidebarLinks()).toEqual([
      "Overview",
      "Notebooks",
      "Shared with me",
      "Templates",
      "Servers",
      "Connections",
      "Policies",
      "Audit log",
      "Sources",
      "Syncs",
    ]);
    expect(within(screen.getByRole("banner")).getByRole("button", { name: SWITCH_PRODUCT }).textContent).toBe(
      "All products",
    );
    expect(itemsOf(openMenu("Kestrel Logistics, organization"))).toEqual([
      "Users",
      "Teams",
      "Service accounts",
      "Roles",
      "Permissions",
      "Applications",
      "Customer services",
      "Certificate authority",
      "Webhooks",
      "Organization settings",
      "Products",
    ]);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(itemsOf(openMenu(SWITCH_PRODUCT))).toEqual(["All products", "Connector", "MCP Gateway", "Notes"]);
  });

  it("keeps 'All products' when a link opens a product's page", async () => {
    await boot(Home, "Welcome, Ada");
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Templates" }),
    );
    await screen.findByRole("heading", { level: 1, name: "Templates" });
    expect(sidebarLinks()).toContain("Servers");
    // Only the page itself is current, not "Notebooks" at /notes, whose path lies above it.
    const current = within(screen.getByRole("navigation", { name: "Main" }))
      .getAllByRole("link")
      .filter((link) => link.getAttribute("aria-current") === "page")
      .map((link) => link.textContent);
    expect(current).toEqual(["Templates"]);
    expect(within(screen.getByRole("banner")).getByRole("button", { name: SWITCH_PRODUCT }).textContent).toBe(
      "All products",
    );
  });

  it("shows no sidebar on an unavailable module's page, and names the module in the switcher without listing it", async () => {
    await boot(UnavailableModule, "Legacy is unavailable");
    expect(screen.queryByRole("navigation", { name: "Main" })).toBeNull();
    expect(within(screen.getByRole("banner")).getByRole("button", { name: SWITCH_PRODUCT }).textContent).toBe(
      "Legacy",
    );
    expect(itemsOf(openMenu(SWITCH_PRODUCT))).toEqual(["All products", "Connector", "MCP Gateway", "Notes"]);
  });

  it("offers a member only the organization's pages they may see", async () => {
    await boot(HomeAsMember, "Welcome, Bob");
    expect(itemsOf(openMenu("Kestrel Logistics, organization"))).toEqual(["Users", "Teams"]);
  });

  it("shows, inside the organization, a way back and only the organization's pages, and the switcher names it", async () => {
    await boot(OrganizationSettings, "Organization settings");
    expect(sidebarLinks()).toEqual([
      "Back to the overview",
      "Users",
      "Teams",
      "Service accounts",
      "Roles",
      "Permissions",
      "Applications",
      "Customer services",
      "Certificate authority",
      "Webhooks",
      "Organization settings",
      "Products",
    ]);
    expect(within(screen.getByRole("banner")).getByRole("button", { name: SWITCH_PRODUCT }).textContent).toBe(
      "Organization",
    );
    const sections = within(screen.getByRole("navigation", { name: "Main" }))
      .getAllByRole("list")
      .map((list) => list.getAttribute("aria-labelledby"))
      .filter((id) => id !== null)
      .map((id) => document.getElementById(id)?.textContent);
    expect(sections).toEqual(["Directory", "Access", "Integrations", "Settings"]);
  });

  it("leads back from the organization to the product the user came from", async () => {
    await boot(Home, "Welcome, Ada");
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Overview" }),
    );
    expect(itemsOf(openMenu(SWITCH_PRODUCT))).toContain("Notes");
    fireEvent.click(screen.getByRole("menuitem", { name: "Notes" }));
    await screen.findByRole("link", { name: "Notebooks" });
    expect(sidebarLinks()).toEqual(["Notebooks", "Shared with me", "Templates"]);
    fireEvent.click(
      within(openMenu("Kestrel Logistics, organization")).getByRole("menuitem", { name: "Teams" }),
    );
    const back = await screen.findByRole("link", { name: "Back to Notes" });
    expect(back.getAttribute("href")).toBe("/notes/notebooks");
  });
});
