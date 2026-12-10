import { composeStories } from "@storybook/react-vite";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as routeStories from "./routes.stories.tsx";

afterEach(cleanup);

const { Home, HomeAsMember, OrganizationSettings } = composeStories(routeStories);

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
function openMenu(name: string) {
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
    expect(sidebarLinks()).toEqual(["Home"]);
    expect(itemsOf(openMenu("Organization Acme"))).toEqual([
      "Users",
      "Teams",
      "Roles",
      "Permissions",
      "Service accounts",
      "Organization settings",
      "Products and licenses",
      "Applications",
      "Webhooks",
    ]);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(itemsOf(openMenu("Switch product"))).toEqual(["Home", "LegacyUnavailable", "Notes"]);
  });

  it("offers a member only the organization's pages they may see", async () => {
    await boot(HomeAsMember, "Welcome, Bob");
    expect(itemsOf(openMenu("Organization Acme"))).toEqual(["Users", "Teams"]);
  });

  it("shows, inside the organization, a way back and only the organization's pages, and the switcher names it", async () => {
    await boot(OrganizationSettings, "Organization settings");
    expect(sidebarLinks()).toEqual([
      "Back to Home",
      "Users",
      "Teams",
      "Roles",
      "Permissions",
      "Service accounts",
      "Organization settings",
      "Products and licenses",
      "Applications",
      "Webhooks",
    ]);
    expect(
      within(screen.getByRole("banner")).getByRole("button", { name: "Switch product" }).textContent,
    ).toBe("Organization");
  });

  it("leads back from the organization to the product the user came from", async () => {
    await boot(Home, "Welcome, Ada");
    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Home" }),
    );
    expect(itemsOf(openMenu("Switch product"))).toContain("Notes");
    fireEvent.click(screen.getByRole("menuitem", { name: "Notes" }));
    await screen.findByRole("link", { name: "Notebooks" });
    expect(sidebarLinks()).toEqual(["Notebooks"]);
    fireEvent.click(within(openMenu("Organization Acme")).getByRole("menuitem", { name: "Teams" }));
    const back = await screen.findByRole("link", { name: "Back to Notes" });
    expect(back.getAttribute("href")).toBe("/notes");
  });
});
