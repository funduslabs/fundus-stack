import { composeStories } from "@storybook/react-vite";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import * as routeStories from "./routes.stories.tsx";

afterEach(cleanup);

const { Home, OrganizationSettings } = composeStories(routeStories);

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

/** Opens the product switcher in the top bar. */
function openSwitcher() {
  fireEvent.pointerDown(screen.getByRole("button", { name: "Switch product" }), {
    button: 0,
    ctrlKey: false,
  });
  return screen.getByRole("menu", { name: "Switch product" });
}

describe("the organization's pages", () => {
  it("are in the product switcher, not in the sidebar, outside the organization", async () => {
    await boot(Home, "Welcome, Ada");
    expect(sidebarLinks()).toEqual(["Home", "Notebooks"]);
    const menu = openSwitcher();
    expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Home",
      "LegacyUnavailable",
      "Notes",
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
  });

  it("are in the sidebar inside the organization, which the switcher names", async () => {
    await boot(OrganizationSettings, "Organization settings");
    expect(sidebarLinks()).toContain("Organization settings");
    expect(sidebarLinks()).toContain("Users");
    expect(
      within(screen.getByRole("banner")).getByRole("button", { name: "Switch product" }).textContent,
    ).toContain("Organization");
  });
});
